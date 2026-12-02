// ===================== v76: Ashfang raiders, Moonhide werewolves and Rime golems, with their warbands =====================
// Three new monsters on KayKit models (CC0): orc raiders that charge in big packs, werewolves that pounce from the
// trees, and slow, hard-hitting frost golems. Each zone they live in also gets one warband: a named leader with two
// elite affixes and a large escort, announced when you come near. Warbands are not part of the named-foe tally.
Object.assign(MONSTERS, {
  orcraider: { name: 'Ashfang Raider', type: 'Humanoid', model: 'orcraider', life: 22, dmg: [4, 9], ar: 55, def: 18, spd: 3.7, xp: 30, range: 1.5, cd: 1.1, style: 'slash', res: { fire: 20 }, ai: 'melee', rad: 0.45, trick: 'charge' },
  werewolf: { name: 'Moonhide Werewolf', type: 'Beast', model: 'werewolf', life: 24, dmg: [5, 10], ar: 70, def: 16, spd: 4.8, xp: 40, range: 1.4, cd: 0.8, style: 'claw', res: { cold: 25, pois: 20 }, ai: 'melee', rad: 0.45, trick: 'pounce' },
  rimegolem: { name: 'Rime Golem', type: 'Spirit', model: 'rimegolem', life: 60, dmg: [7, 14], cold: [4, 8], ar: 50, def: 40, spd: 1.9, xp: 60, range: 1.9, cd: 1.8, style: 'slash', res: { cold: 75, phys: 20, fire: -25, pois: 60 }, ai: 'melee', rad: 0.8 },
});
// procedural figures when "Animated 3D models" is off
Object.assign(MODEL_PRESETS, {
  orcraider: { bulk: 1.3, skin: '#5a6a3a', cloth: '#4a3020', head: 'bare', eyes: '#ffb030', weapon: 'axe', pauldrons: 'bone' },
  werewolf: { bulk: 1.2, skin: '#4a4038', cloth: '#2a2420', claws: true, eyes: '#ffd040', hunch: 0.4 },
  rimegolem: { scale: 1.5, bulk: 1.7, skin: '#8aa8c0', cloth: '#5a7890', crystals: '#bfe8ff', eyes: '#bfffff', claws: true },
});
Object.assign(KK.MAP, {
  orcraider: { src: 'OrcRaider', h: 2.0, keep: '*', slim: true, tint: '#b8b0a0', eyes: 0xffb030, weapon: 'axe' },
  werewolf: { src: 'Werewolf_Man', h: 2.1, keep: '*', slim: true, tint: '#a8a098', eyes: 0xffd040 },
  rimegolem: { src: 'FrostGolem', h: 3.0, keep: '*', slim: true, tint: '#b8c4cc', eyes: 0xbfffff, headS: 1 },
});
KK.byPreset = null;
const WARBAND = {
  // where they roam (mixed into ~30% of ordinary packs) and the one warband per zone
  ZONE: { wild: ['werewolf', 'orcraider'], barrens: ['orcraider', 'orcraider', 'rimegolem'], glass1: ['rimegolem'], glass2: ['rimegolem', 'rimegolem'], weald: ['werewolf', 'werewolf'], cloister1: ['werewolf'], steppe: ['orcraider', 'orcraider'] },
  BAND: {
    barrens: { kind: 'orcraider', name: 'Grukk Ashfang, Raid-Chief', mods: ['brutish', 'swift'], escort: ['orcraider', 'orcraider', 'orcraider', 'orcraider', 'orcraider'], scale: 1.35, col: 0xff9a3a },
    weald: { kind: 'werewolf', name: 'Old Greymaw, the Moon-Alpha', mods: ['swift', 'bloodbound'], escort: ['werewolf', 'werewolf', 'werewolf'], scale: 1.3, col: 0xffd040 },
    glass2: { kind: 'rimegolem', name: 'The Rime Colossus', mods: ['frostcaller', 'stoneflesh'], escort: ['rimegolem', 'prismshade', 'prismshade'], scale: 1.4, col: 0xbfefff },
    steppe: { kind: 'orcraider', name: 'Skarra the Ash-Tusked', mods: ['cinderthrower', 'brutish'], escort: ['orcraider', 'orcraider', 'orcraider', 'orcraider', 'pyrehound', 'pyrehound'], scale: 1.35, col: 0xff6a20 },
  },
  n: { orcraider: [3, 5], werewolf: [2, 3], rimegolem: [1, 1] },
};
generateZone = wrap(generateZone, function (orig, id) {
  const z = orig(id);
  try {
    const L = WARBAND.ZONE[id], packs = z.spec && z.spec.packs; if (!L || !packs) return z;
    const plain = packs.filter(P => !P.boss && !P.mini && !P.wb && Object.keys(P).every(k => PACK_KEYS.has(k)));
    for (const P of plain) { if (Math.random() > 0.18) continue; P.kind = pick(L); P.hexer = false; const [a, b] = WARBAND.n[P.kind]; P.n = irnd(a, b); }
    const B = WARBAND.BAND[id]; if (B && plain.length > 3) { const start = packs[0]; const far = plain.slice().sort((a, b) => Math.hypot(b.x - start.x, b.z - start.z) - Math.hypot(a.x - start.x, a.z - start.z)); const P = far[Math.min(far.length - 1, 1 + Math.floor(Math.random() * 3))]; packs.push({ wb: id, kind: B.kind, x: P.x + 1.5, z: P.z - 1.5, lvl: P.lvl + 1 }); }
  } catch (e) { console.warn('warband', e); }
  return z;
});
spawnPack = wrap(spawnPack, function (orig, z, P) {
  if (!P.wb) return orig(z, P); const B = WARBAND.BAND[P.wb]; if (!B) return;
  const dl = (DIFFS[G.player.difficulty || 0] || DIFFS[0]).lvl, lvl = P.lvl + dl;
  const m = spawnMonster(z, B.kind, P.x, P.z, lvl, { name: B.name, unique: true, mods: [...B.mods], tag: 'warband' });
  m.wb = P.wb; m.life = m.maxLife = Math.round(m.maxLife * 2.2); m.xp = Math.round(m.xp * 3); m.rig.root.scale.multiplyScalar(B.scale); m.rad *= 1.2;
  try { const s = glowSprite(B.col, 2.2, m.rig.root, 0); s.position.y = 0.15; s.material.opacity = 0.3; } catch (e) { }
  B.escort.forEach((k, i) => { const a = i / B.escort.length * TAU; spawnMonster(z, k, P.x + Math.cos(a) * 2.6, P.z + Math.sin(a) * 2.6, lvl, { minionOf: m }); });
});
let wbCheckT = 0;
simStep = wrap(simStep, function (orig, dt) {
  const r = orig(dt);
  try { wbCheckT -= dt; if (wbCheckT <= 0 && G.zone && G.player) { wbCheckT = 0.5; const p = G.player; for (const m of G.zone.monsters) { if (!m.wb || m.dead || m.announced) continue; if (Math.hypot(m.x - p.x, m.z - p.z) < 18) { m.announced = true; toast(`A warband approaches: ${m.name}!`, '#ff9a3a'); AudioSys.play('roar', 0.6); } } } } catch (e) { }
  return r;
});
killMonster = wrap(killMonster, function (orig, m, ...a) {
  const was = m && !m.dead; const r = orig(m, ...a);
  try { if (was && m.wb) { const zone = G.zone, lvl = m.lvl; [genGear(lvl + 2, 250, chance(0.35) ? 'unique' : 'rare'), genGear(lvl + 1, 220, 'rare'), genGear(lvl + 1, 200)].forEach((it, i) => later(0.3 + i * 0.12, () => { if (G.zone === zone) spawnLoot(it, m.x, m.z, 0, 2); })); for (let i = 0; i < 2; i++) spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(25, 50)), 2); toast(`${m.name} falls, and the warband breaks.`, '#ff9a3a'); } } catch (e) { console.warn('warband kill', e); }
  return r;
});
// events and rifts can field them too
evKinds = wrap(evKinds, function (orig) { const k = orig(), id = G.zone && G.zone.id; const L = WARBAND.ZONE[id]; return L ? k.concat(L) : k; });
try { if (RIFT_THEMES) for (const t of Object.values(RIFT_THEMES)) { if (!t.kinds) continue; if (t.kinds.includes('briarstag') || t.kinds.includes('cinderhound')) t.kinds.push('werewolf'); if (t.kinds.includes('prismshade') || t.kinds.includes('glassling')) t.kinds.push('rimegolem'); if (t.kinds.includes('pyrehound') || t.kinds.includes('brinelurker')) t.kinds.push('orcraider'); } } catch (e) { }
try { if (typeof RO_EXACT !== 'undefined') RO_EXACT['A warband approaches'] = 'Se apropie o ceată'; } catch (e) { }
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred15) { h.dataset.cred15 = 1; h.insertAdjacentHTML('beforeend', ' Orc, werewolf and frost golem: <b>KayKit Mystery Monthly</b> (CC0).'); } });
window.__WB = WARBAND;
