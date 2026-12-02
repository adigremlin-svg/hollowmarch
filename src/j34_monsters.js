// ===================== v33: nine new monster types, three per act =====================
// Each has its own trick: charges, blinking away, raising the fallen, burning or chilling blows.
Object.assign(MONSTERS, {
  // act I
  cinderhound: { name: 'Cinderhound', type: 'Beast', model: 'cinderhound', life: 11, dmg: [2, 5], fireHit: [2, 4], ar: 35, def: 7, spd: 5.2, xp: 14, range: 1.3, cd: 0.9, style: 'claw', res: { fire: 60, cold: -20 }, ai: 'melee', rad: 0.45, trick: 'pounce' },
  bogcrone: { name: 'Bog Crone', type: 'Undead', model: 'bogcrone', life: 14, dmg: [2, 6], ar: 25, def: 4, spd: 2.6, xp: 24, range: 9, cd: 2.4, ai: 'caster', proj: 'blight', res: { pois: 75 }, rad: 0.38, trick: 'raise' },
  cryptwarden: { name: 'Crypt Warden', type: 'Undead', model: 'cryptwarden', life: 34, dmg: [4, 9], ar: 50, def: 30, spd: 2.2, xp: 34, range: 1.6, cd: 1.5, style: 'slash', res: { phys: 20, cold: 30, pois: 60 }, ai: 'melee', rad: 0.5, trick: 'charge' },
  // act II
  brinelurker: { name: 'Brine Lurker', type: 'Beast', model: 'brinelurker', life: 30, dmg: [5, 11], ar: 60, def: 20, spd: 3.0, xp: 40, range: 1.6, cd: 1.3, style: 'claw', res: { cold: 40, pois: 25 }, ai: 'melee', rad: 0.6, trick: 'charge' },
  prismshade: { name: 'Prism Shade', type: 'Spirit', model: 'prismshade', life: 14, dmg: [4, 8], ar: 45, def: 10, spd: 3.4, xp: 36, range: 9, cd: 2.0, ai: 'caster', proj: 'shard', res: { cold: 60, light: 60, phys: 25 }, rad: 0.38, trick: 'blink' },
  saltarcher: { name: 'Salt Archer', type: 'Undead', model: 'saltarcher', life: 16, dmg: [3, 7], ar: 60, def: 14, spd: 3.6, xp: 32, range: 8, cd: 1.6, ai: 'skirm', proj: 'spine', res: { cold: 30, pois: 60 }, rad: 0.38 },
  // act III
  briarstag: { name: 'Briar Stag', type: 'Beast', model: 'briarstag', life: 28, dmg: [6, 12], ar: 85, def: 26, spd: 4.4, xp: 50, range: 1.6, cd: 1.2, style: 'claw', res: { pois: 40, fire: -20 }, ai: 'melee', rad: 0.6, trick: 'charge' },
  hollowmonk: { name: 'Hollow Monk', type: 'Undead', model: 'hollowmonk', life: 20, dmg: [5, 10], cold: [3, 7], ar: 95, def: 22, spd: 4.0, xp: 48, range: 1.4, cd: 0.75, style: 'slash', res: { cold: 50, pois: 50 }, ai: 'melee', rad: 0.4, trick: 'pounce' },
  rootcaller: { name: 'Root-Caller', type: 'Spirit', model: 'rootcaller', life: 18, dmg: [4, 9], ar: 60, def: 16, spd: 2.8, xp: 55, range: 9, cd: 2.3, ai: 'caster', proj: 'blight', res: { pois: 75, cold: 25 }, rad: 0.38, trick: 'raise' },
});
Object.assign(MODEL_PRESETS, {
  bogcrone: { bulk: 0.85, female: true, skin: '#7a8a6a', cloth: '#3a3a22', robe: true, robec: '#2e2e1a', head: 'hood', hoodc: '#3a3a20', eyes: '#c8ff40', weapon: 'staff', wtint: '#8aff40', trinkets: true, hunch: 0.55 },
  cryptwarden: { scale: 1.15, bulk: 1.3, skeleton: true, skin: '#c8b898', cloth: '#3a3028', head: 'helm', eyes: '#ffb030', weapon: 'axe', shield: 'tower', pauldrons: 'bone' },
  prismshade: { float: true, bulk: 0.8, cloth: '#2a4a6a', robe: true, robec: '#1e3a5a', head: 'hood', hoodc: '#28486a', skin: '#bfe8ff', eyes: '#bfffff', crystals: '#9ad8ff', claws: true, armLen: 1.2 },
  saltarcher: { skeleton: true, skin: '#f0ece0', cloth: '#d8d0c0', eyes: '#9ad8ff', weapon: 'bow' },
  hollowmonk: { skeleton: true, skin: '#a8b8a0', cloth: '#3a4438', robe: true, robec: '#2e382c', head: 'hood', hoodc: '#3a4636', eyes: '#9affd0', claws: true },
  rootcaller: { skeleton: true, skin: '#c8b890', cloth: '#3a2a1a', robe: true, robec: '#2a1e12', head: 'hood', hoodc: '#3a2a18', eyes: '#aaff44', weapon: 'staff', wtint: '#8acc40', trinkets: true },
});
// rigged skeleton models where they fit (falls back to the presets above)
Object.assign(KK.MAP, {
  cryptwarden: { src: 'Skeleton_Warrior', h: 2.15, keep: ['Skeleton_Warrior_Helmet'], tint: '#d8c8a0', eyes: 0xffb030, skel: true },
  saltarcher: { src: 'Skeleton_Minion', h: 1.8, keep: [], tint: '#cfc6b4', eyes: 0x9ad8ff, skel: true, weapon: 'bow' },
  hollowmonk: { src: 'Skeleton_Rogue', h: 1.85, keep: ['Skeleton_Rogue_Hood', 'Skeleton_Rogue_Cape'], tint: '#a8c0a0', eyes: 0x9affd0, skel: true },
  rootcaller: { src: 'Skeleton_Mage', h: 1.8, keep: ['Skeleton_Mage_Hat'], tint: '#d8c090', eyes: 0xaaff44, skel: true, weapon: 'staff' },
});
KK.byPreset = null;
buildModel = wrap(buildModel, function (orig, key) {
  if (key === 'cinderhound') return buildQuadruped({ color: '#4a2416', scale: 1.1, spines: true });
  if (key === 'brinelurker') return buildQuadruped({ color: '#a8a088', scale: 1.6, spines: true });
  if (key === 'briarstag') return buildQuadruped({ color: '#4a5a32', scale: 1.5, spines: true });
  return orig(key);
});
// glowing eyes / embers on the beasts so they read at a glance
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o) {
  const m = orig(z, kind, x, y, lvl, o);
  try { const col = { cinderhound: 0xff6a20, brinelurker: 0x9ad8ff, briarstag: 0xaaff44 }[kind]; if (col && m.rig && m.rig.root) { const s = glowSprite(col, 1.1, m.rig.root, 0); s.position.set(0, 0.7, 0.2); s.material.opacity = 0.45; } } catch (e) { }
  return m;
});
// where they live
const NEWMON_ZONE = {
  wild: ['cinderhound', 'cinderhound', 'bogcrone'], oss1: ['cryptwarden', 'bogcrone'], oss2: ['cryptwarden', 'cryptwarden', 'bogcrone'], chapel: ['bogcrone', 'cryptwarden'],
  barrens: ['brinelurker', 'saltarcher', 'saltarcher'], glass1: ['prismshade', 'saltarcher'], glass2: ['prismshade', 'prismshade', 'saltarcher'], throne: [],
  weald: ['briarstag', 'briarstag', 'rootcaller'], cloister1: ['hollowmonk', 'rootcaller'], cloister2: ['hollowmonk', 'hollowmonk', 'rootcaller'],
};
const PACK_KEYS = new Set(['kind', 'x', 'z', 'lvl', 'n', 'hexer', 'champ', 'unique']);
generateZone = wrap(generateZone, function (orig, id) {
  const z = orig(id);
  try { const L = NEWMON_ZONE[id]; if (L && L.length && z.spec && z.spec.packs) for (const P of z.spec.packs) { if (P.boss || !Object.keys(P).every(k => PACK_KEYS.has(k)) || Math.random() > 0.34) continue; P.kind = pick(L); P.hexer = false; if (P.kind === 'cinderhound') P.n = Math.max(P.n, 3); else if (P.kind === 'cryptwarden' || P.kind === 'brinelurker' || P.kind === 'briarstag') P.n = Math.min(P.n, 3); } } catch (e) { console.warn('newmon', e); }
  return z;
});
RIFT_THEMES.ossuary.kinds.push('cryptwarden', 'bogcrone'); RIFT_THEMES.fen.kinds.push('cinderhound', 'bogcrone');
RIFT_THEMES.salt.kinds.push('brinelurker', 'prismshade', 'saltarcher'); RIFT_THEMES.weald.kinds.push('briarstag', 'hollowmonk', 'rootcaller');
evKinds = wrap(evKinds, function (orig) { const k = orig(), id = G.zone.id; return k.concat(id === 'weald' ? ['briarstag', 'rootcaller'] : id === 'barrens' ? ['brinelurker', 'saltarcher'] : ['cinderhound']); });
// burning blows
damagePlayer = wrap(damagePlayer, function (orig, pkt, src) {
  if (src && src.D && src.D.fireHit && pkt && !pkt.fire && pkt.phys) { const [a, b] = src.D.fireHit; pkt = { ...pkt, fire: Math.round(irnd(a, b) * (1 + 0.15 * (src.lvl - 1))) }; }
  return orig(pkt, src);
});
// tricks
function trickTick(m, dt) {
  const D = m.D, p = G.player; if (!D.trick || m.dead || m.ally || m.state === 'idle' || p.dead) return;
  if ((m.status.stun || 0) > 0) return;
  m.trT = (m.trT ?? rnd(1.5, 4)) - dt;
  if (m.dash) { const S = m.dash; S.t -= dt; const st = S.spd * dt; if (!moveCircle(m, S.dx * st, S.dz * st)) S.t = 0; m.rot = Math.atan2(S.dx, S.dz);
    if (S.t <= 0) { m.dash = null; const d = Math.hypot(p.x - m.x, p.z - m.z); if (d < 1.4 + m.rad) { damagePlayer({ phys: Math.round(irnd(m.dmg[0], m.dmg[1]) * (D.trick === 'charge' ? 1.6 : 1.1)) }, m); if (D.trick === 'charge') p.chill = Math.max(p.chill || 0, 0.4); }
      FX.burst(m.x, 0.3, m.z, D.trick === 'charge' ? 0x6a5a48 : 0xff7a30, 20, 3, { normal: D.trick === 'charge', size: 0.4 }); m.busy = 0.5; m.busyMax = 0.5; }
    return; }
  if (m.trT > 0 || m.busy > 0) return; const d = Math.hypot(p.x - m.x, p.z - m.z);
  if ((D.trick === 'charge' && d > 3.5 && d < 10) || (D.trick === 'pounce' && d > 2.5 && d < 7)) {
    if (!losClear(m.x, m.z, p.x, p.z, 0.3)) { m.trT = 1; return; }
    const dx = (p.x - m.x) / d, dz = (p.z - m.z) / d, ch = D.trick === 'charge'; m.trT = ch ? rnd(6, 8) : rnd(3.5, 5);
    const go = () => { if (m.dead) return; m.dash = { dx, dz, spd: ch ? 15 : 13, t: Math.min(0.75, (d - 0.8) / (ch ? 15 : 13)) }; m.anim.state = 'attack'; m.anim.atk = 0; m.anim.style = 'claw'; };
    if (ch) { m.busy = 0.55; m.busyMax = 0.55; FX.telegraph(m.x + dx * d * 0.5, m.z + dz * d * 0.5, 1.2, 0.5, 0xffa040, () => { }); AudioSys.play('roar', 0.35, m.x, m.z); later(0.5, go); } else go();
    return; }
  if (D.trick === 'blink' && d < 3.2) { m.trT = rnd(4, 6);
    for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, r = rnd(5, 8), X = p.x + Math.cos(a) * r, Z = p.z + Math.sin(a) * r; if (circleFree(X, Z, m.rad) && losClear(p.x, p.z, X, Z, 0.3)) {
      FX.burst(m.x, 1, m.z, 0x9ad8ff, 30, 4, { size: 0.35 }); m.x = X; m.z = Z; FX.burst(X, 1, Z, 0xbfefff, 30, 4, { size: 0.35 }); AudioSys.play('frost', 0.4, X, Z); m.cd = Math.min(m.cd, 0.4); break; } }
    return; }
  if (D.trick === 'raise') { m.trT = rnd(7, 9); const c = G.zone.monsters.find(o => o.dead && !o.raised && !o.revived && !o.boss && !o.unique && o.D && !o.D.trick && G.time - (o.deathT || 0) > 1.5 && Math.hypot(o.x - m.x, o.z - m.z) < 9);
    if (c) { c.dead = false; c.revived = true; c.life = Math.round(c.maxLife * 0.6); c.anim = newAnim(); c.state = 'chase'; c.mesh.visible = true; m.busy = 0.7; m.busyMax = 0.7; m.anim.state = 'cast'; m.anim.cast = 0;
      FX.burst(c.x, 0.5, c.z, m.kind === 'rootcaller' ? 0xaaff44 : 0x8acc30, 40, 3, { up: 2, size: 0.4 }); AudioSys.play('poison', 0.5, c.x, c.z); } }
}
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { if (G.zone) for (const m of G.zone.monsters) if (m.D && m.D.trick) trickTick(m, dt); } catch (e) { console.warn('trick', e); } return r; });
// three new side quests for the new foes
SIDEQ.push(
  { id: 'hounds', act: 1, name: 'Hounds of Cinder', giver: 'Elder Corvin', kinds: ['cinderhound'], need: 30, what: 'cinderhounds', where: 'in the Gloamfens', reward: '800 gold and a rare amulet', give: p => { p.gold += 800; const it = newItem('amulet', { ilvl: p.level + 2 }); makeRare(it); return [it]; } },
  { id: 'lurkers', act: 2, name: 'What Waits in the Brine', giver: 'Harbour-Reeve Odo', kinds: ['brinelurker', 'prismshade'], need: 30, what: 'brine lurkers or prism shades', where: 'in the Salt Barrens and the Vaults', reward: 'a legendary item', give: p => [genGear(p.level + 1, 250, 'unique')] },
  { id: 'monks', act: 3, name: 'The Hollow Choir', giver: 'Abbot Ravel', kinds: ['hollowmonk', 'rootcaller', 'briarstag'], need: 35, what: 'hollow monks, root-callers or briar stags', where: 'in the Weald and the Cloister', reward: 'a set item and two attribute points', give: p => { p.statPts += 2; return [genGear(p.level + 1, 250, 'set')]; } },
);
window.__NM = { NEWMON_ZONE, trickTick };
