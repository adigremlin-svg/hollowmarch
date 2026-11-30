// ===================== v36: elite affixes, late item bases, high-tier affixes =====================
// 1. Six new champion / unique monster affixes, each with a visible tell
// 2. Item bases for levels 22-30 in every slot
// 3. Prefixes and suffixes for item levels 15-28 (the old ones stopped at level 9)
Object.assign(CHAMP_MODS, {
  thornwarded: { name: 'Thornwarded', desc: 'melee blows against it wound you back' },
  frostcaller: { name: 'Frostcaller', desc: 'looses rings of frost' },
  bloodbound: { name: 'Bloodbound', desc: 'heals from the wounds it deals' },
  cinderthrower: { name: 'Cinderthrower', desc: 'lobs burning pitch from afar' },
  warded: { name: 'Warded', desc: 'raises a ward that turns all harm aside' },
  veilstep: { name: 'Veilstepping', desc: 'steps through the veil to your side' },
});
const EMODS = ['thornwarded', 'frostcaller', 'bloodbound', 'cinderthrower', 'warded', 'veilstep'];
damageMonster = wrap(damageMonster, function (orig, m, pkt, src) {
  const r = orig(m, pkt, src);
  try { const p = G.player; if (r > 0 && src === p && m.mods && m.mods.includes('thornwarded') && Math.hypot(m.x - p.x, m.z - p.z) < 3.2 && !p.dead) { if (!m._thT || G.time - m._thT > 0.35) { m._thT = G.time; damagePlayer({ phys: Math.max(1, Math.round(Math.min(r * 0.12, p.S.maxLife * 0.06))) }, null); FX.burst(p.x, 1.2, p.z, 0x8a5a2a, 8, 2, { size: 0.25 }); } } } catch (e) { }
  return r;
});
damagePlayer = wrap(damagePlayer, function (orig, pkt, src) {
  const p = G.player, l0 = p.life; const r = orig(pkt, src);
  try { if (src && src.mods && src.mods.includes('bloodbound') && !src.dead) { const h = Math.round((l0 - p.life) * 0.6); if (h > 0) { src.life = Math.min(src.maxLife, src.life + h); FX.burst(src.x, 1.4, src.z, 0xc01818, 10, 2, { size: 0.3 }); } } } catch (e) { }
  return r;
});
function eliteTick(m, dt) {
  const p = G.player; if (m.dead || m.ally || m.state === 'idle' || p.dead || (m.status.stun || 0) > 0) return; const d = Math.hypot(p.x - m.x, p.z - m.z), zone = G.zone;
  for (const md of m.mods) {
    const k = '_' + md; m[k] = (m[k] ?? rnd(1, 3)) - dt; if (m[k] > 0) continue;
    if (md === 'frostcaller') { if (d > 6) { m[k] = 0.5; continue; } m[k] = rnd(5, 7); const x = m.x, z = m.z, dmg = Math.round(irnd(m.dmg[0], m.dmg[1]) * 0.8);
      FX.telegraph(x, z, 4.5, 0.9, 0x9ad8ff, () => { if (G.zone !== zone || m.dead) return; FX.ring(x, z, 0xbfefff, 4.5, 0.5); FX.burst(x, 0.6, z, 0xbfefff, 50, 6, { size: 0.35 }); AudioSys.play('frost', 0.5, x, z); if (Math.hypot(p.x - x, p.z - z) < 4.5) damagePlayer({ cold: dmg, chill: 2.5 }, m); }); }
    else if (md === 'cinderthrower') { if (d < 4 || d > 13 || !losClear(m.x, m.z, p.x, p.z, 0.2)) { m[k] = 0.6; continue; } m[k] = rnd(3.5, 5); const x = p.x, z = p.z, dmg = Math.round(irnd(m.dmg[0], m.dmg[1]) * 1.1) + m.lvl;
      FX.telegraph(x, z, 1.8, 1.0, 0xff6a20, () => { if (G.zone !== zone) return; FX.burst(x, 0.5, z, 0xff8a30, 45, 5, { size: 0.45 }); AudioSys.play('fire', 0.5, x, z); if (Math.hypot(p.x - x, p.z - z) < 1.8) damagePlayer({ fire: dmg }, m); }); }
    else if (md === 'warded') { if (d > 10) { m[k] = 0.5; continue; } m[k] = rnd(8, 10); m.immune = true; const ring = glowSprite(0xfff0b0, 2.6, m.rig.root, 0); ring.position.y = 1; ring.material.opacity = 0.55; AudioSys.play('rune', 0.4, m.x, m.z);
      later(2.2, () => { m.immune = false; if (ring.parent) ring.parent.remove(ring); }); }
    else if (md === 'veilstep') { if (d < 4.5 || d > 16) { m[k] = 0.6; continue; } m[k] = rnd(5, 7);
      for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, X = p.x + Math.cos(a) * 1.8, Z = p.z + Math.sin(a) * 1.8; if (circleFree(X, Z, m.rad)) { FX.burst(m.x, 1, m.z, 0x9a5aff, 30, 4, { size: 0.35 }); m.x = X; m.z = Z; FX.burst(X, 1, Z, 0xc08aff, 30, 4, { size: 0.35 }); AudioSys.play('portal', 0.35, X, Z); m.cd = Math.min(m.cd, 0.3); break; } } }
    else m[k] = 999;
  }
}
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { if (G.zone) for (const m of G.zone.monsters) if (m.mods && m.mods.length && (m.champ || m.unique) && m.mods.some(x => EMODS.includes(x))) eliteTick(m, dt); } catch (e) { console.warn('elite', e); } return r; });

// ---- late bases ----
Object.assign(BASES, {
  ashenblade: { name: 'Ashen Greatsword', icon: 'sword', vis: 'sword', w: 2, h: 3, slot: 'weapon', dmg: [19, 40], lvl: 23, req: { str: 95, dex: 60 }, sock: 3, price: 2200 },
  ruinaxe: { name: 'Ruin Axe', icon: 'axe', vis: 'axe', w: 2, h: 3, slot: 'weapon', dmg: [22, 44], lvl: 25, req: { str: 110 }, sock: 3, price: 2400 },
  warmaul: { name: 'Hollow Warmaul', icon: 'mace', vis: 'mace', w: 2, h: 3, slot: 'weapon', dmg: [25, 46], lvl: 26, req: { str: 115 }, sock: 3, price: 2500 },
  kingsglaive: { name: "Sunken King's Glaive", icon: 'polearm', vis: 'polearm', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [32, 70], lvl: 28, req: { str: 120, dex: 70 }, sock: 5, price: 3200 },
  stormbow: { name: 'Stormstring Bow', icon: 'bow', vis: 'bow', w: 2, h: 4, slot: 'weapon', twoH: true, ranged: true, dmg: [16, 40], lvl: 26, req: { dex: 115 }, sock: 4, price: 2800 },
  starstaff: { name: 'Fallen-Star Staff', icon: 'staff', vis: 'staff', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [13, 32], lvl: 26, sock: 5, mods: { mana: 70 }, tint: '#ffd27a', price: 2800 },
  lichwand: { name: 'Lich-Finger Wand', icon: 'wand', vis: 'wand', w: 1, h: 2, slot: 'weapon', dmg: [10, 22], lvl: 24, sock: 2, mods: { mana: 40 }, tint: '#b8ffb0', price: 2200 },
  hollowhelm: { name: 'Hollow Helm', icon: 'helm', w: 2, h: 2, slot: 'head', def: [38, 48], lvl: 25, req: { str: 75 }, sock: 3, price: 1800 },
  kingsplate: { name: 'Plate of the Sunken Court', icon: 'armor', w: 2, h: 3, slot: 'torso', def: [98, 122], lvl: 27, req: { str: 115 }, sock: 4, price: 3000 },
  aegis: { name: 'Ashen Aegis', icon: 'shield', w: 2, h: 3, slot: 'shield', def: [42, 54], block: 36, lvl: 26, req: { str: 95 }, sock: 3, price: 2400, shieldVis: 'heater' },
  wargauntlets: { name: 'Cinderforged Gauntlets', icon: 'gloves', w: 2, h: 2, slot: 'gloves', def: [14, 19], lvl: 24, req: { str: 60 }, price: 1400 },
  marchboots: { name: 'Marchwarden Boots', icon: 'boots', w: 2, h: 2, slot: 'boots', def: [14, 19], lvl: 24, req: { str: 60 }, price: 1400 },
  platebelt: { name: 'Plated Girdle', icon: 'belt', w: 2, h: 2, slot: 'belt', def: [12, 16], lvl: 24, req: { str: 60 }, price: 1400 },
});
// gear rolls pick from GEAR_KEYS, which was built before these bases existed
for (const k of ['ashenblade', 'ruinaxe', 'warmaul', 'kingsglaive', 'stormbow', 'starstaff', 'lichwand', 'hollowhelm', 'kingsplate', 'aegis', 'wargauntlets', 'marchboots', 'platebelt']) if (!GEAR_KEYS.includes(k)) GEAR_KEYS.push(k);

// ---- high-tier affixes ----
PREFIXES.push(
  { n: 'Merciless', g: ['W'], l: 15, m: { ed: [71, 110] } }, { n: 'Ruinous', g: ['W'], l: 24, m: { ed: [111, 160] } },
  { n: 'Infernal', g: ['W', 'J'], l: 16, m: { fireMin: [6, 12], fireMax: [14, 28] } }, { n: 'Glacial', g: ['W'], l: 16, m: { coldMin: [5, 10], coldMax: [12, 24] } },
  { n: 'Tempestuous', g: ['W', 'J'], l: 18, m: { lightMin: [1, 3], lightMax: [28, 52] } },
  { n: 'Adamant', g: ['A'], l: 18, m: { defPct: [61, 100] } }, { n: 'Unyielding', g: ['A'], l: 26, m: { defPct: [101, 150] } },
  { n: 'Prismatic', g: ['A', 'J'], l: 17, m: { resAll: [13, 22] } }, { n: 'Starlit', g: ['A', 'J'], l: 27, m: { resAll: [23, 30] } },
  { n: 'Sovereign', g: ['J', 'staff', 'wand'], l: 24, m: { allSkills: [2, 2] } }, { n: 'Voracious', g: ['W', 'J'], l: 20, m: { leech: [5, 9] } },
);
SUFFIXES.push(
  { n: 'of the Ancients', g: ['A', 'J'], l: 18, m: { life: [36, 60] } }, { n: 'of the Titan', g: ['A', 'J'], l: 27, m: { life: [61, 95] } },
  { n: 'of Fortune', g: ['A', 'J'], l: 20, m: { mf: [26, 45] } }, { n: 'of Fury', g: ['W', 'gloves'], l: 15, m: { ias: [20, 35] } },
  { n: 'of the Choir', g: ['staff', 'wand', 'J'], l: 16, m: { fcr: [15, 25] } }, { n: 'of the Long March', g: ['boots'], l: 15, m: { frw: [20, 35] } },
  { n: 'of the Bear', g: ['A', 'J'], l: 18, m: { vit: [10, 20] } }, { n: 'of the Giant', g: ['A', 'J', 'W'], l: 18, m: { str: [10, 20] } },
  { n: 'of Thornwall', g: ['A'], l: 20, m: { thorns: [12, 30] } }, { n: 'of Annihilation', g: ['W'], l: 26, m: { dmgMax: [12, 24] } },
);
window.__IT = { EMODS, eliteTick }; window.__dp = m => damagePlayer({ phys: 200 }, m);
