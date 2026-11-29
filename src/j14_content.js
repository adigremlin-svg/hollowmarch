// ===================== ACT III, TIDECALLER, EVENTS, SECRET BOSS, RIFT MAPS, LORE, PET, CHARMS =====================
// ---------- zones ----------
Object.assign(ZONES, {
  stillhold: { name: 'Stillhold', sub: 'A monastery that learned to be very quiet', mood: 'town', safe: true, size: 44, act: 3 },
  weald: { name: 'The Petrified Weald', sub: 'A forest that forgot how to breathe', mood: 'wild', size: 96, mlvl: [20, 22], act: 3 },
  cloister1: { name: 'The Lichen Cloister', sub: 'Upper cloister', mood: 'dungeon', size: 72, mlvl: [23, 24], act: 3 },
  cloister2: { name: 'The Lichen Cloister', sub: 'Lower cloister', mood: 'dungeon', size: 72, mlvl: [25, 26], act: 3 },
  apex: { name: 'The Hollow Apex', sub: 'Court of the Hollow King', mood: 'boss', size: 46, mlvl: [27, 28], act: 3 },
  vault: { name: 'The Weeping Vault', sub: 'Beneath every crown, a grave', mood: 'boss', size: 46, mlvl: [34, 34] },
});
const ZONE_TINT = { stillhold: { floor: '#bdbcae' }, weald: { floor: '#a9ad9a' }, cloister1: { floor: '#a2b29a', wall: '#8a9c82' }, cloister2: { floor: '#98a890', wall: '#7a8a72' }, apex: { floor: '#b4aab8', wall: '#9a8ea0' }, vault: { floor: '#8a92aa', wall: '#6a7090' } };
Object.assign(ZONE_LIGHT, {
  stillhold: { hemi: [0xa0aca4, 0x3a4030, 1.45], sun: [0xdce4cc, 1.55], fog: [0x0e120e, 0.016], plight: [0xffc890, 5, 14], bg: 0x080a08 },
  weald: { hemi: [0x9ea89a, 0x3a3a30, 1.45], sun: [0xd4dcc4, 1.6], fog: [0x101410, 0.018], plight: [0xffc890, 9, 15], bg: 0x080a08 },
  cloister1: { hemi: [0x5a7060, 0x0a120a, 0.5], sun: [0x90b090, 0.14], fog: [0x040604, 0.028], plight: [0xd8ffc8, 26, 17], bg: 0x020302 },
  cloister2: { hemi: [0x50685a, 0x081008, 0.46], sun: [0x80a080, 0.12], fog: [0x030503, 0.03], plight: [0xd8ffc8, 26, 17], bg: 0x020302 },
  apex: { hemi: [0x8a7a90, 0x1a1018, 0.7], sun: [0xffb070, 0.6], fog: [0x0a0608, 0.022], plight: [0xffc090, 22, 17], bg: 0x050304 },
  vault: { hemi: [0x6a7a98, 0x0a0c18, 0.6], sun: [0xbfe0ff, 0.4], fog: [0x04060c, 0.024], plight: [0xd0e8ff, 24, 17], bg: 0x020308 },
});
// ---------- monsters ----------
Object.assign(MONSTERS, {
  stonehusk: { name: 'Stonehusk', type: 'Construct', model: 'stonehusk', life: 26, dmg: [5, 10], ar: 80, def: 36, spd: 2.3, xp: 50, range: 1.6, cd: 1.5, style: 'slash', res: { phys: 25, light: 40, pois: 50 }, ai: 'melee', rad: 0.55 },
  lichenseer: { name: 'Lichen-Seer', type: 'Spirit', model: 'lichenseer', life: 16, dmg: [4, 9], ar: 60, def: 16, spd: 3.0, xp: 48, range: 9, cd: 2.2, ai: 'caster', proj: 'blight', res: { pois: 75, cold: 25 }, rad: 0.38 },
  basilisk: { name: 'Grey Basilisk', type: 'Beast', model: 'basilisk', life: 21, dmg: [5, 10], cold: [3, 6], ar: 80, def: 28, spd: 4.2, xp: 46, range: 1.5, cd: 1.1, style: 'claw', res: { fire: 30, pois: 30 }, ai: 'melee', rad: 0.55 },
  hollowking: { name: 'The Hollow King', type: 'Sunken Monarch', model: 'hollowking', life: 520, dmg: [20, 36], ar: 360, def: 110, spd: 3.0, xp: 12000, range: 3.2, cd: 1.4, style: 'slash', res: { fire: 40, cold: 40, light: 40, pois: 50 }, ai: 'boss', rad: 1.2, boss: true },
  unwept: { name: 'The Unwept Crown', type: 'Grief Incarnate', model: 'unwept', life: 700, dmg: [24, 42], ar: 420, def: 130, spd: 3.3, xp: 30000, range: 3.0, cd: 1.3, style: 'claw', res: { fire: 50, cold: 50, light: 50, pois: 50, phys: 15 }, ai: 'boss', rad: 1.25, boss: true },
});
Object.assign(MODEL_PRESETS, {
  tidecaller: { tabard: '#0e3444', emblem: '#5ad8ff', trinkets: true, bulk: 1.0, female: true, skin: '#c8b8a8', cloth: '#163848', robe: true, robec: '#10303e', head: 'hood', hoodc: '#143a48', cape: '#0c2a38', crystals: '#7ae8ff', eyes: null },
  leviathan: { scale: 1.45, bulk: 1.45, skin: '#2a6a78', skinTex: 'rock', cloth: '#1a4a58', cloth2: '#123a48', hunch: 0.35, eyes: '#9affff', bareArms: true, armLen: 1.3, claws: true, head: 'horns', crystals: '#7affee' },
  deepspawn: { scale: 1.2, bulk: 1.4, skin: '#2a5a68', skinTex: 'rock', cloth: '#1a3a48', cloth2: '#10303a', hunch: 0.45, eyes: '#7affff', bareArms: true, armLen: 1.3, claws: true, crystals: '#5ad8ff' },
  stonehusk: { scale: 1.2, bulk: 1.6, skin: '#8a8a7e', skinTex: 'rock', cloth: '#5a5a50', cloth2: '#4a4a42', hunch: 0.3, eyes: '#c8ff9a', bareArms: true, armLen: 1.25, claws: true, head: 'horns', crystals: '#8ac860' },
  lichenseer: { bulk: 0.9, skin: '#9aa890', cloth: '#3a4a2a', robe: true, robec: '#2a3a1e', head: 'hood', hoodc: '#3a4a28', eyes: '#c8ff60', weapon: 'staff', wtint: '#8aff40', trinkets: true, hunch: 0.3 },
  hollowking: { scale: 2.2, bulk: 1.1, skin: '#8a8070', skinTex: 'rock', cloth: '#2a2030', robe: true, robec: '#201828', head: 'crown', gem: '#ff9a3a', eyes: '#ff9a3a', crystals: '#ffb060', weapon: 'scythe', cape: '#3a1a2a', tabard: '#1a1420', emblem: '#ff9a3a', pauldrons: 'bone' },
  unwept: { float: true, scale: 2.3, cloth: '#1a1a2a', robec: '#141420', head: 'crown', skin: '#c8c8d8', eyes: '#bfefff', claws: true, armLen: 1.4, crystals: '#bfefff', cape: '#2a2a40', lantern: true },
  peddler: { bulk: 1.05, skin: '#c89474', cloth: '#5a4a2a', cloth2: '#3a2e1a', head: 'hood', hoodc: '#6a4a24', trinkets: true, quiver: true, hunch: 0.2, weapon: 'staff', wtint: '#ffc060' },
});
// ---------- class: Tidecaller ----------
CLASSES.tidecaller = { name: 'Tidecaller', blurb: 'A drowned priestess who walked back out of the sea. Harpoons of brine, curses of the deep, and a leviathan shape she wears like a cloak.', base: { str: 20, dex: 20, vit: 20, ene: 20 }, life: 52, lifeLvl: 2, lifeVit: 3, mana: 22, manaLvl: 1.5, manaEne: 1.5, stam: 84, stamVit: 1, start: ['harpoon', 'jerkin'], first: 'tidelance', branches: ['Tides', 'Abyss', 'Depths'] };
Object.assign(SKILLS, {
  tidelance: { name: 'Tide Lance', cls: 'tidecaller', branch: 0, row: 0, req: 1, type: 'active', mana: l => 6 + l * 0.5, desc: l => `Hurl a lance of brine that pierces every foe in a line for ${4 + 5 * l}-${8 + 7 * l} tide damage (half physical, half cold) and knocks them back.` },
  surgewave: { name: 'Surge Wave', cls: 'tidecaller', branch: 0, row: 1, req: 3, pre: 'tidelance', type: 'active', mana: l => 10 + l, desc: l => `A wall of water crashes forward in a wide cone, dealing ${6 + 6 * l}-${10 + 8 * l} tide damage, chilling and hurling foes away.` },
  maelstrom: { name: 'Maelstrom', cls: 'tidecaller', branch: 0, row: 2, req: 8, pre: 'surgewave', type: 'active', mana: l => 18 + l, desc: l => `Open a whirlpool for 4 seconds. It drags foes toward its eye and deals ${3 + 3 * l}-${5 + 4 * l} tide damage ten times.` },
  drowningcurse: { name: 'Drowning Mark', cls: 'tidecaller', branch: 1, row: 0, req: 1, type: 'active', mana: () => 6, desc: l => `Mark foes in a ${(3 + 0.3 * l).toFixed(1)}-yard radius for ${8 + l}s. Marked foes are chilled and take +${20 + 3 * l}% damage from every source.` },
  brinehide: { name: 'Brinehide', cls: 'tidecaller', branch: 1, row: 1, req: 4, pre: 'drowningcurse', type: 'passive', desc: l => `Passive: +${15 + 10 * l}% defense and +${2 * l}% to all resistances.` },
  leviathanform: { name: 'Leviathan Form', cls: 'tidecaller', branch: 1, row: 2, req: 8, pre: 'brinehide', type: 'active', mana: () => 20, desc: l => `Become a leviathan for ${30 + 5 * l}s: +${30 + 4 * l}% life, +${40 + 8 * l}% weapon damage, +20% attack speed, +50% defense, and every strike splashes ${40 + 5 * l}% of its damage as cold onto nearby foes.` },
  tidemastery: { name: 'Tide Mastery', cls: 'tidecaller', branch: 2, row: 0, req: 1, type: 'passive', desc: l => `Passive: +${15 * l}% damage to tide skills.` },
  riptidestep: { name: 'Riptide Step', cls: 'tidecaller', branch: 2, row: 1, req: 3, pre: 'tidemastery', type: 'active', mana: l => Math.max(8, 16 - Math.floor(l / 2)), desc: l => `Surge up to 12 yards toward the target. Foes you pass through take ${5 + 5 * l}-${9 + 7 * l} tide damage and are thrown aside.` },
  deepcall: { name: 'Call of the Deep', cls: 'tidecaller', branch: 2, row: 2, req: 8, pre: 'riptidestep', type: 'active', mana: () => 24, desc: l => `Summon a Deepspawn with ${70 + 30 * l} life that hits for ${5 + 3 * l}-${10 + 5 * l} and drains the life of what it strikes. Only one at a time.` },
});
Object.assign(BASES, {
  harpoon: { name: "Whaler's Harpoon", icon: 'polearm', vis: 'polearm', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [3, 8], lvl: 1, sock: 2, mods: { mana: 8 }, tint: '#5ad8ff', price: 60 },
  tidespear: { name: 'Tidespear', icon: 'polearm', vis: 'polearm', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [14, 32], lvl: 14, req: { str: 45, dex: 45 }, sock: 4, mods: { mana: 15 }, tint: '#5ad8ff', price: 1200 },
  charm1: { name: 'Small Charm', icon: 'charm1', w: 1, h: 1, slot: 'charm', charm: true, lvl: 1, price: 250, tip: () => '<div class="g">Keep it in your bag to gain its power.</div>' },
  charm2: { name: 'Large Charm', icon: 'charm2', w: 1, h: 2, slot: 'charm', charm: true, lvl: 8, price: 450, tip: () => '<div class="g">Keep it in your bag to gain its power.</div>' },
  charm3: { name: 'Grand Charm', icon: 'charm3', w: 1, h: 3, slot: 'charm', charm: true, lvl: 16, price: 700, tip: () => '<div class="g">Keep it in your bag to gain its power.</div>' },
  lorepage: { name: 'Lore Page', icon: 'page', w: 1, h: 1, slot: 'misc', use: true, named: true, lvl: 1, price: 10, tip: it => `<div class="g">${G.player && G.player.lore && G.player.lore[it.page] ? 'Already in your journal.' : 'A page you have not read.'} Use it to add it to your journal.</div>` },
  riftmap: { name: 'Rift Map', icon: 'map', w: 1, h: 1, slot: 'misc', use: true, named: true, lvl: 1, price: 160, tip: it => { const M_ = it.map; return `<div>${RIFT_THEMES[M_.theme].name}, tier ${M_.tier}</div><div class="m">${M_.mods.map(k => RIFT_MODS[k].name + ': ' + RIFT_MODS[k].desc).join('<br>')}</div><div class="g">Use it to open this rift. Its guardian is drawn from the theme. Three maps of one tier fuse into a map of the next tier in the Crucible.</div>`; } },
  sigilfrag: { name: 'Sigil Fragment', icon: 'sigil', w: 1, h: 1, slot: 'misc', named: true, lvl: 1, price: 600, tip: () => '<div class="g">One of three. Fragments of Thorns, Glass and Ash fuse into a Hollow Sigil in the Ashen Crucible.</div>' },
  hollowsigil: { name: 'Hollow Sigil', icon: 'sigil2', w: 1, h: 2, slot: 'misc', use: true, named: true, lvl: 1, price: 3000, tip: () => '<div class="g">Use it inside a town to tear open the way to the Weeping Vault, where something wears a crown of tears. It is spent on use.</div>' },
});
GEAR_KEYS.push('harpoon', 'tidespear');
// ---------- uniques and class sets ----------
UNIQUES.push(
  { id: 'leviathanrib', name: "Leviathan's Rib", base: 'tidespear', lvl: 16, mods: { ed: 150, tideDmgPct: 40, coldMin: 6, coldMax: 14, life: 30 }, lore: 'Whalers hung it over the harbour gate. The sea kept coming back for it.' },
  { id: 'stonewake', name: 'Stonewake Mantle', base: 'saltplate', lvl: 22, mods: { defPct: 150, resAll: 25, life: 60, thorns: 20 }, lore: 'Woven from the bark of a tree that turned to stone mid-sigh.' },
  { id: 'greycrook', name: "The Grey Shepherd's Crook", base: 'choirstaff', lvl: 22, mods: { allSkills: 2, fcr: 25, coldDmgPct: 30, tideDmgPct: 30, mana: 60 }, lore: 'Her flock never strayed. They could not move at all.' },
  { id: 'annulus', name: 'Annulus of the Hollow King', base: 'charm3', lvl: 26, noDrop: true, mods: { allSkills: 1, life: 40, resAll: 12, mf: 20 }, lore: 'A ring of the Sunken Crown, too wide for any finger. It was never meant to be worn.' },
  { id: 'crownunwept', name: 'Crown of the Unwept', base: 'glasscrown', lvl: 30, noDrop: true, mods: { allSkills: 3, life: 80, resAll: 30, mf: 50, fcr: 20 }, lore: 'Every jewel is a tear that never fell.' },
  { id: 'tearunwept', name: 'Tear of the Unwept', base: 'charm1', lvl: 30, noDrop: true, mods: { allSkills: 1, mf: 15, resAll: 8 }, lore: 'Warm. Salt. Still falling.' },
);
Object.assign(SETS, {
  oathbinder: { cls: 'warden', name: "Oathbinder's Harness", pieces: [
      { name: "Oathbinder's Helm", base: 'visor', lvl: 14, mods: { life: 30, str: 10 } },
      { name: "Oathbinder's Hauberk", base: 'cuirass', lvl: 15, mods: { defPct: 100, vit: 12 } },
      { name: "Oathbinder's Grip", base: 'chaingloves', lvl: 14, mods: { ias: 20, leech: 4 } }],
    bonus: { 2: { life: 50, ar: 150 }, 3: { fx_tempestShatter: 1, allSkills: 1, resAll: 15 } } },
  kilnmother: { cls: 'emberwitch', name: "Kilnmother's Vestments", pieces: [
      { name: "Kilnmother's Locket", base: 'amulet', lvl: 14, mods: { fireDmgPct: 20, mana: 30 } },
      { name: "Kilnmother's Diadem", base: 'glasscrown', lvl: 16, mods: { fcr: 15, resFire: 30 } },
      { name: 'Cord of the Bellows', base: 'studded', lvl: 14, mods: { mana: 40, regen: 4 } }],
    bonus: { 2: { fcr: 20, fireDmgPct: 25 }, 3: { fx_cinderSplit: 1, allSkills: 1, manaPct: 20 } } },
  ossuarywarden: { cls: 'bonebinder', name: "Ossuary Warden's Shroud", pieces: [
      { name: "Sexton's Last Rite", base: 'glasswand', lvl: 15, mods: { boneDmgPct: 30, mana: 25 } },
      { name: 'Ribcage Hauberk', base: 'cuirass', lvl: 15, mods: { defPct: 80, life: 35 } },
      { name: "Gravedigger's Boots", base: 'greaves', lvl: 14, mods: { frw: 25, resCold: 25 } }],
    bonus: { 2: { boneDmgPct: 30, mana: 40 }, 3: { fx_lanceFan: 1, allSkills: 1, fcr: 20 } } },
  deepwater: { cls: 'tidecaller', name: 'Deepwater Regalia', pieces: [
      { name: 'Deepwater Harpoon', base: 'tidespear', lvl: 15, mods: { tideDmgPct: 30, ed: 80 } },
      { name: 'Brinescale Mail', base: 'cuirass', lvl: 15, mods: { defPct: 90, resCold: 30 } },
      { name: 'Pearl of the Drowned Deep', base: 'amulet', lvl: 14, mods: { tideDmgPct: 20, mana: 30, life: 20 } }],
    bonus: { 2: { tideDmgPct: 25, life: 40 }, 3: { fx_surgeMaelstrom: 1, allSkills: 1, resAll: 15 } } },
});
Object.assign(MOD_TEXT, { tideDmgPct: v => `+${v}% to tide skill damage`, fx_tempestShatter: () => 'Tempest Spin ends in a free Ground Shatter', fx_cinderSplit: () => 'Cinder Orb splits into three orbs', fx_lanceFan: () => 'Marrow Lance fires a fan of three lances', fx_surgeMaelstrom: () => 'Surge Wave leaves a maelstrom in its wake' });
// ---------- quests ----------
QUESTS.push(
  { id: 'shepherd', act: 3, name: 'The Grey Shepherd', giver: 'Abbot Ravel', desc: ['Abbot Ravel says a lichen-seer called Thessaly herds basilisks through the Petrified Weald, and every pilgrim they catch becomes a statue on the road. End her.', 'Thessaly is dead. Return to Abbot Ravel in Stillhold.', 'The Weald is quieter. The statues on the road no longer turn their heads.'], reward: '1500 gold and a Grand Charm' },
  { id: 'king', act: 3, name: 'The Hollow King', giver: 'Abbot Ravel', desc: ['When the Sunken Crown drowned, its king floated. He walked inland, and everything he passed turned to stone. He holds court at the Hollow Apex, above the Lichen Cloister. Break him.', 'The Hollow King is broken. Bring word to Stillhold.', 'The Hollow King is dust. Whatever wore the Sunken Crown is gone, at last.'], reward: 'Two skill points, five attribute points and the Annulus of the Hollow King' },
);
function questReward(id) {
  const p = G.player;
  if (id === 'shepherd') { p.gold += 1500; const c = makeCharm(3, 24); if (!p.inv.autoAdd(c)) spawnLoot(c, p.x, p.z); }
  if (id === 'king') { p.skillPts += 2; p.statPts += 5; const u = UNIQUES.find(x => x.id === 'annulus'); const it = newItem(u.base, { ilvl: 28 }); makeUnique(it, u); if (!p.inv.autoAdd(it)) spawnLoot(it, p.x, p.z); recalc(p); }
}
// ---------- rift themes, lore ----------
const RIFT_THEMES = {
  ossuary: { name: 'Ossuary Rift', kinds: ['gravebound', 'wraith', 'bloat', 'gravebound'] },
  fen: { name: 'Fen Rift', kinds: ['ashling', 'mirelurch', 'stalker', 'spinehog', 'hexer'] },
  salt: { name: 'Salt Rift', kinds: ['saltwight', 'glassling', 'scuttler'] },
  weald: { name: 'Stone Rift', kinds: ['stonehusk', 'lichenseer', 'basilisk'] },
};
const LORE = [
  ['The First Fire', 'Before Cinderwatch had walls it had a single brazier, carried out of the drowning city by a girl who would not let it go out. The Wardens still swear their oath to her, though no one remembers her name.'],
  ['On the Sunken Crown', 'The crown was gold, and the city was proud, and the sea was patient. When the waters rose the bells rang for three days. On the fourth day they rang from below.'],
  ['Saint Imrel\'s Confession', 'I sealed the ossuary because the dead were singing. I told the parish it was plague. Forgive me. It was a hymn, and I knew the words.'],
  ['A Warden\'s Letter', 'Mother, the fens are worse than they told us. The ashlings laugh when they die. Do not send Tomas. Keep him by the fire. Keep him by the fire.'],
  ['Vharra\'s Roots', 'The thorn-blight does not spread. It remembers. Wherever something was buried in grief, the roots find it, and drink.'],
  ['The Abbess\'s Last Vespers', 'We sang as the water rose. We sang as it reached the altar. We are singing still. Come and listen, pilgrim. Come closer.'],
  ['A Saltreach Ledger', 'Forty ships out. Nine ships back. The nine were made of glass, and their crews were very quiet, and they would not stop smiling.'],
  ['The Glass Choir', 'Ozrael found that a voice held in glass never tires. So he gathered voices. The vaults ring at night with every sailor the sea ever took.'],
  ['Stillhold\'s Rule', 'Speak softly. Walk softly. The stone listens, and what it hears, it keeps. Brother Kel spoke in anger once. He is in the garden now, still angry.'],
  ['The Grey Shepherd', 'Thessaly loved her flock too well to let them leave. A basilisk\'s gaze is only a kind of love that cannot let go.'],
  ['What Floated Up', 'The king did not drown with his crown. He was too hollow to sink. He rose, and walked, and wherever he walked the world went still, as if holding its breath.'],
  ['The Unwept', 'There is a grief so large it was never mourned. It sits beneath every crown, in a vault no map shows, and it is still waiting for someone to weep for it.'],
];
const LORE_BONUS = { 3: { life: 25 }, 6: { resAll: 10 }, 9: { mf: 25, gf: 50 }, 12: { allSkills: 1 } };
function makeLorePage(prefUnread = true) { const p = G.player; const unread = LORE.map((_, i) => i).filter(i => !p.lore[i]); const i = prefUnread && unread.length && chance(0.75) ? pick(unread) : irnd(0, LORE.length - 1); return newItem('lorepage', { page: i, name: 'Lore: ' + LORE[i][0], rarity: 'rare' }); }
function makeMap(tier, theme) { tier = clamp(tier, 1, 30); theme = theme || pick(Object.keys(RIFT_THEMES)); const pool = Object.keys(RIFT_MODS), mods = []; const nm = tier >= 6 ? 3 : tier >= 3 ? 2 : 1; while (mods.length < nm) { const k = pick(pool); if (!mods.includes(k)) mods.push(k); } return newItem('riftmap', { rarity: 'magic', map: { tier, theme, mods }, name: `${RIFT_THEMES[theme].name} Map, tier ${tier}` }); }
const FRAGS = { thorns: 'Thorns', glass: 'Glass', ash: 'Ash' };
function makeFrag(k) { return newItem('sigilfrag', { rarity: 'unique', frag: k, name: 'Sigil Fragment of ' + FRAGS[k] }); }
// ---------- charms ----------
const CHARM_AFFIX = [
  { n: 'Ruby', pre: 1, m: { life: [3, 8] } }, { n: 'Sapphire', pre: 1, m: { mana: [3, 8] } }, { n: 'Shimmering', pre: 1, m: { resAll: [2, 4] } },
  { n: 'Ember-Kissed', pre: 1, m: { resFire: [4, 8] } }, { n: 'Frost-Kissed', pre: 1, m: { resCold: [4, 8] } }, { n: 'Storm-Kissed', pre: 1, m: { resLight: [4, 8] } }, { n: 'Fen-Kissed', pre: 1, m: { resPois: [4, 8] } },
  { n: 'Fine', pre: 1, m: { ar: [8, 20] } }, { n: 'Kindled', pre: 1, g: 3, m: { fireDmgPct: [3, 6] } }, { n: 'Wintry', pre: 1, g: 3, m: { coldDmgPct: [3, 6] } }, { n: 'Ossuary', pre: 1, g: 3, m: { boneDmgPct: [3, 6] } }, { n: 'Tidal', pre: 1, g: 3, m: { tideDmgPct: [3, 6] } },
  { n: 'of Fortune', m: { mf: [2, 6] } }, { n: 'of Greed', m: { gf: [5, 12] } }, { n: 'of Pacing', m: { frw: [1, 3] } }, { n: 'of Strength', m: { str: [1, 2] } }, { n: 'of Dexterity', m: { dex: [1, 2] } },
  { n: 'of Vita', m: { vit: [1, 2] } }, { n: 'of the Mind', m: { ene: [1, 2] } }, { n: 'of Balance', m: { fcr: [2, 4] } },
];
function makeCharm(size, ilvl) {
  size = size || (ilvl >= 16 ? irnd(1, 3) : ilvl >= 8 ? irnd(1, 2) : 1); const it = newItem('charm' + size, { ilvl }); const k = [0, 1, 1.6, 2.3][size] * (1 + ilvl / 25);
  const pres = CHARM_AFFIX.filter(a => a.pre && (!a.g || a.g <= size)), sufs = CHARM_AFFIX.filter(a => !a.pre); const p = chance(0.75) ? pick(pres) : null, s = !p || chance(0.45) ? pick(sufs) : null;
  it.rarity = 'magic'; it.prefix = p ? p.n : null; it.suffix = s ? s.n : null; it.mods = {};
  for (const a of [p, s]) if (a) for (const key in a.m) { const [lo, hi] = a.m[key]; it.mods[key] = (it.mods[key] || 0) + Math.max(1, Math.round(irnd(lo, hi) * k)); }
  it.reqLvl = Math.max(1, Math.floor(ilvl * 0.6)); return it;
}
Object.assign(ICONS, {
  charm1: () => `<path d="M10 2 Q17 4 17 11 Q16 18 10 18.5 Q4 18 3 11 Q3 4 10 2Z" fill="url(#tn)" stroke="#c9a463" stroke-width=".7"/><circle cx="10" cy="10.5" r="3" fill="url(#tg)"/><path d="M10 2 V0.5" stroke="#c9a463"/>`,
  charm2: () => `<path d="M10 2 Q18 6 17 20 Q16 34 10 38 Q4 34 3 20 Q2 6 10 2Z" fill="url(#tn)" stroke="#c9a463" stroke-width=".8"/><circle cx="10" cy="14" r="3.2" fill="url(#tg)"/><circle cx="10" cy="26" r="2.4" fill="url(#tg)"/><path d="M6 20 H14" stroke="#c9a463" stroke-width=".8"/>`,
  charm3: () => `<path d="M10 2 Q18 8 18 30 Q17 52 10 58 Q3 52 2 30 Q2 8 10 2Z" fill="url(#tn)" stroke="#e0c070" stroke-width="1"/>${[14, 30, 46].map(y => `<circle cx="10" cy="${y}" r="3.4" fill="url(#tg)"/>`).join('')}<path d="M5 22 H15 M5 38 H15" stroke="#e0c070" stroke-width=".8"/>`,
  page: () => `<path d="M4 2 H14 L17 5 V18 H4Z" fill="#e0d2a8" stroke="#6a5a3a" stroke-width=".6"/><path d="M14 2 V5 H17" fill="#c8b890" stroke="#6a5a3a" stroke-width=".5"/><path d="M6 7 H14 M6 9.5 H15 M6 12 H13 M6 14.5 H14" stroke="#5a3a2a" stroke-width=".7"/><circle cx="13.5" cy="15.5" r="2" fill="#8a1a1a"/>`,
  map: () => `<path d="M2 4 L7 2 L13 4 L18 2 V16 L13 18 L7 16 L2 18Z" fill="#c8b890" stroke="#5a4a30" stroke-width=".6"/><path d="M7 2 V16 M13 4 V18" stroke="#8a7a5a" stroke-width=".5"/><path d="M4 12 Q8 6 11 10 T16 7" stroke="#8a3aff" stroke-width="1.2" fill="none"/><circle cx="16" cy="7" r="1.6" fill="#c070ff"/>`,
  sigil: () => `<path d="M10 1 L18 9 L13 19 L4 16 L2 7Z" fill="#2a2430" stroke="#c9a463" stroke-width=".8"/><path d="M10 5 L14 10 L10 15 L6 10Z" fill="url(#tg)"/>`,
  sigil2: () => `<circle cx="10" cy="20" r="9" fill="#1a1420" stroke="#e0c070" stroke-width="1.2"/><path d="M10 11 L15 20 L10 29 L5 20Z" fill="url(#tg)"/><circle cx="10" cy="20" r="2.4" fill="#fff"/><path d="M3 6 Q10 1 17 6 M3 34 Q10 39 17 34" stroke="#e0c070" stroke-width="1" fill="none"/>`,
});
// ---------- skill icons ----------
Object.assign(SKILL_ICON_BODY, {
  tidelance: `<path d="M6 42 L36 12" stroke="#5ad8ff" stroke-width="5" stroke-linecap="round"/><path d="M36 12 L44 4 L42 14 L34 16Z" fill="#dff"/><path d="M8 30 Q14 26 12 36 M18 40 Q22 34 26 40" stroke="#9ef" stroke-width="2" fill="none"/>`,
  surgewave: `<path d="M4 40 Q10 14 26 10 Q40 8 44 20 Q34 16 30 24 Q26 34 44 36 L44 44 H4Z" fill="#1a7a9a"/><path d="M26 10 Q40 8 44 20 Q36 17 32 22" stroke="#dff" stroke-width="2.5" fill="none"/>`,
  maelstrom: `${[0, 1, 2, 3].map(i => `<path d="M24 24 m${-16 + i * 3} 0 a${16 - i * 3} ${16 - i * 3} 0 1 1 ${2 * (16 - i * 3) - 3} 3" stroke="${['#0a5a7a', '#1a8aaa', '#5ad8ff', '#dff'][i]}" stroke-width="2.5" fill="none"/>`).join('')}<circle cx="24" cy="24" r="3" fill="#012"/>`,
  drowningcurse: `<circle cx="24" cy="22" r="14" fill="#06222c" stroke="#3ab0d0" stroke-width="2"/><path d="M14 22 Q19 16 24 22 T34 22" stroke="#5ad8ff" stroke-width="2.5" fill="none"/><circle cx="18" cy="30" r="2" fill="#9ef"/><circle cx="26" cy="33" r="1.5" fill="#9ef"/><circle cx="31" cy="29" r="1.2" fill="#9ef"/>`,
  brinehide: `<path d="M10 8 H38 V24 Q36 38 24 44 Q12 38 10 24Z" fill="#1a5a6a" stroke="#9ef" stroke-width="2"/>${[14, 20, 26, 32].map(y => `<path d="M14 ${y} q5 -4 10 0 q5 -4 10 0" stroke="#5ad8ff" stroke-width="1.5" fill="none"/>`).join('')}`,
  leviathanform: `<path d="M6 34 Q12 12 30 12 Q42 12 44 22 Q38 20 36 26 Q42 30 40 36 Q30 30 24 36 Q16 40 6 34Z" fill="#1a6a7a" stroke="#7affee" stroke-width="1.5"/><circle cx="34" cy="18" r="2.4" fill="#9affff"/><path d="M14 30 l4 -4 l4 4 l4 -4" stroke="#dff" stroke-width="1.5" fill="none"/>`,
  tidemastery: `<path d="M24 6 Q36 22 34 30 Q32 40 24 40 Q16 40 14 30 Q12 22 24 6Z" fill="#1a8aaa"/><path d="M8 40 Q16 34 24 40 T40 40" stroke="#dff" stroke-width="2.5" fill="none"/><circle cx="24" cy="26" r="4" fill="#dff"/>`,
  riptidestep: `<path d="M6 34 Q16 30 22 34 T38 30" stroke="#5ad8ff" stroke-width="3" fill="none" stroke-dasharray="4 3"/><circle cx="38" cy="22" r="7" fill="#1a8aaa"/><path d="M8 24 Q18 18 26 22" stroke="#9ef" stroke-width="2" fill="none"/>`,
  deepcall: `<path d="M12 44 L14 24 Q8 16 16 10 H32 Q40 16 34 24 L36 44Z" fill="#1a4a58" stroke="#5ad8ff" stroke-width="2"/><circle cx="20" cy="16" r="2.2" fill="#7ff"/><circle cx="28" cy="16" r="2.2" fill="#7ff"/><path d="M4 44 Q14 38 24 44 T44 44" stroke="#5ad8ff" stroke-width="2" fill="none"/>`,
});
// ---------- stat hooks ----------
function extraMods(p, m) {
  for (const e of p.inv.items) { const it = e.it, B = BASES[it.base]; if (B.charm && p.level >= (it.reqLvl || 1)) addMods(m, it.mods); }
  const n = Object.keys(p.lore || {}).length; for (const k in LORE_BONUS) if (n >= +k) addMods(m, LORE_BONUS[k]);
  if (p.skills.brinehide) m.resAll = (m.resAll || 0) + 2 * skillLvl(p, 'brinehide');
  const lv = p.buffs.leviathan; if (lv && lv.until > G.time) { m.lifePct = (m.lifePct || 0) + 30 + 4 * lv.L; m.ias = (m.ias || 0) + 20; }
}
function extraRecalc(p, S, m, L) {
  S.fx = {}; for (const k in m) if (k.startsWith('fx_')) S.fx[k.slice(3)] = m[k];
  S.tideDmgPct = (m.tideDmgPct || 0) + 15 * L('tidemastery');
  if (L('brinehide')) S.def = Math.floor(S.def * (1 + (15 + 10 * L('brinehide')) / 100));
  const lv = p.buffs.leviathan; if (lv && lv.until > G.time) { const k = 1 + (40 + 8 * lv.L) / 100; S.dmg = [Math.floor(S.dmg[0] * k), Math.floor(S.dmg[1] * k)]; S.def = Math.floor(S.def * 1.5); }
}
function extraTransmute(its, done) {
  if (its.length === 3 && its.every(i => i.base === 'sigilfrag') && new Set(its.map(i => i.frag)).size === 3) { AudioSys.play('roar', 0.5); toast('The fragments scream as they fuse. The Hollow Sigil is whole.', '#e0c070'); return done([newItem('hollowsigil', { rarity: 'unique', name: 'Hollow Sigil' })]); }
  if (its.length === 3 && its.every(i => i.base === 'riftmap') && its.every(i => i.map.tier === its[0].map.tier) && its[0].map.tier < 30) return done([makeMap(its[0].map.tier + 1, its[0].map.theme)]);
  if (its.length === 3 && its.every(i => BASES[i.base].charm && i.rarity === 'magic') && its.every(i => i.base === its[0].base)) { const size = +its[0].base.slice(5); return done([makeCharm(Math.min(3, size + 1), Math.max(...its.map(i => i.ilvl || 1)))]); }
  return null;
}
RECIPES.push({ name: 'Sigil Fragments of Thorns, Glass and Ash → the Hollow Sigil' }, { name: '3 rift maps of one tier → a map of the next tier' }, { name: '3 magic charms of one size → a charm one size larger' });
// ---------- tide skills ----------
function tidePkt(p, lo, hi) { const v = irnd(lo, hi) * (1 + (p.S.tideDmgPct || 0) / 100); return { phys: Math.round(v * 0.5), cold: Math.round(v * 0.5), chill: 1.2 }; }
function knock(m, fx, fz, dist) { if (m.boss || m.dead || m.unique) dist *= m.boss ? 0 : 0.4; if (!dist) return; const dx = m.x - fx, dz = m.z - fz, d = Math.hypot(dx, dz) || 1; for (let i = 0; i < 6; i++) moveCircle(m, dx / d * dist / 6, dz / d * dist / 6); }
function waterFX(x, z, n = 20, spd = 4) { FX.burst(x, 0.8, z, 0x5ad8ff, n, spd, { size: 0.35, life: 0.5 }); FX.burst(x, 0.5, z, 0xdff8ff, Math.round(n / 2), spd * 0.7, { size: 0.25, life: 0.4, grav: 8 }); }
function maelstromAt(cx, cz, L, ticks, rad, owner) {
  const zid = G.zone.id; FX.ring(cx, cz, 0x5ad8ff, rad, 0.5); AudioSys.play('frost', 0.6, cx, cz);
  for (let i = 0; i < ticks; i++) later(0.2 + i * 0.4, () => { if (!G.zone || G.zone.id !== zid) return;
    for (let k = 0; k < 18; k++) { const a = Math.random() * TAU, r = rnd(0.3, rad); FX.add.emit(cx + Math.cos(a) * r, rnd(0.1, 0.6), cz + Math.sin(a) * r, -Math.sin(a) * 6 - Math.cos(a) * 2, rnd(0.2, 1), Math.cos(a) * 6 - Math.sin(a) * 2, k % 3 ? 0x3ab8e0 : 0xdff8ff, 0.32, 0.5); }
    FX.ring(cx, cz, 0x1a8aaa, rad * 0.8, 0.35, { y: 0.15 });
    for (const m of G.zone.monsters) { if (m.dead) continue; const d = Math.hypot(m.x - cx, m.z - cz); if (d < rad + 1 + m.rad) { if (!m.boss && d > 0.6) moveCircle(m, (cx - m.x) / d * 0.5, (cz - m.z) / d * 0.5); damageMonster(m, tidePkt(owner, 3 + 3 * L, 5 + 4 * L), owner); } } });
}
const EXTRA_SKILLS = {
  tidelance(p, L, S, tx, tz, t, d, nx, nz) { spawnProjectile({ kind: 'water', team: 'p', owner: p, x: p.x + nx * 0.6, z: p.z + nz * 0.6, dx: nx, dz: nz, speed: 18, life: 1.2, pierce: true, pkt: { ...tidePkt(p, 4 + 5 * L, 8 + 7 * L), knock: 1.1 } }); AudioSys.play('frost', 0.7); AudioSys.play('swing', 0.4); },
  surgewave(p, L, S, tx, tz, t, d, nx, nz) { const ba = Math.atan2(nz, nx), R = 8; AudioSys.play('frost'); AudioSys.play('boom', 0.4); G.shake = 0.15;
    for (let i = 0; i < 70; i++) { const a = ba + rnd(-0.75, 0.75), s = rnd(9, 15); FX.add.emit(p.x + Math.cos(a) * 0.8, rnd(0.2, 1.4), p.z + Math.sin(a) * 0.8, Math.cos(a) * s, rnd(0.5, 2), Math.sin(a) * s, i % 3 ? 0x3ab8e0 : 0xdff8ff, 0.5, 0.55, 2, 0.6); }
    for (const m of G.zone.monsters) { if (m.dead) continue; const dx = m.x - p.x, dz = m.z - p.z, dd = Math.hypot(dx, dz); if (dd > R + m.rad) continue; let da = Math.atan2(dz, dx) - ba; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; if (Math.abs(da) > 0.8 && dd > 1.2) continue; damageMonster(m, { ...tidePkt(p, 6 + 6 * L, 10 + 8 * L), chill: 2.5, knock: 3 }, p); }
    for (const o of G.zone.objects) if (o.breakable && !o.used && Math.hypot(o.x - p.x, o.z - p.z) < 5) breakBarrel(o);
    if (S.fx.surgeMaelstrom) { const L2 = Math.max(1, skillLvl(p, 'maelstrom') || Math.ceil(L / 2)); maelstromAt(p.x + nx * 4.5, p.z + nz * 4.5, L2, 6, 2.8, p); } },
  maelstrom(p, L, S, tx, tz, t, d, nx, nz) { let cx = tx, cz = tz; if (d > 16) { cx = p.x + nx * 16; cz = p.z + nz * 16; } maelstromAt(cx, cz, L, 10, 3.5, p); },
  drowningcurse(p, L, S, tx, tz) { const rad = 3 + 0.3 * L; FX.ring(tx, tz, 0x3ab0d0, rad, 0.6, { r0: rad * 0.2 }); waterFX(tx, tz, 30, 3); AudioSys.play('hex');
    for (const m of G.zone.monsters) if (!m.dead && Math.hypot(m.x - tx, m.z - tz) < rad + m.rad) { m.drownUntil = G.time + 8 + L; m.drownP = 20 + 3 * L; m.status.chill = Math.max(m.status.chill, m.boss ? 2 : 4); if (m.state === 'idle') m.state = 'chase'; } },
  leviathanform(p, L) { p.buffs.leviathan = { until: G.time + 30 + 5 * L, L }; recalc(p); setForm(p, 'leviathan'); AudioSys.play('roar', 0.7); AudioSys.play('frost', 0.6); waterFX(p.x, p.z, 60, 6); FX.ring(p.x, p.z, 0x5ad8ff, 4, 0.7); },
  riptidestep(p, L, S, tx, tz, t, d, nx, nz) { const max = Math.min(12, d); let X = p.x, Z = p.z; for (let s = 0.5; s <= max; s += 0.5) { const x = p.x + nx * s, z = p.z + nz * s; if (!circleFree(x, z, p.rad)) break; X = x; Z = z; }
    const sx = p.x, sz = p.z; const hit = new Set(); for (const m of G.zone.monsters) { if (m.dead) continue; if (segDist(m.x, m.z, sx, sz, X, Z) < 1.4 + m.rad) hit.add(m); }
    for (let i = 0; i <= 10; i++) { const k = i / 10; waterFX(lerp(sx, X, k), lerp(sz, Z, k), 6, 3); }
    p.x = X; p.z = Z; p.cmd = null; AudioSys.play('tele', 0.7); AudioSys.play('frost', 0.5);
    for (const m of hit) { const side = ((m.x - sx) * nz - (m.z - sz) * nx) > 0 ? 1 : -1; damageMonster(m, tidePkt(p, 5 + 5 * L, 9 + 7 * L), p); if (!m.boss && !m.dead) for (let i = 0; i < 5; i++) moveCircle(m, nz * side * 0.4, -nx * side * 0.4); } },
  deepcall(p, L, S, tx, tz, t, d, nx, nz) { let X = tx, Z = tz; if (d > 12 || !circleFree(X, Z, 0.6)) { X = p.x + nx * 1.5; Z = p.z + nz * 1.5; if (!circleFree(X, Z, 0.6)) { X = p.x; Z = p.z; } }
    G.summons.filter(s => s.deep && !s.dead).forEach(s => { s.dead = true; s.anim.dead = true; s.deathT = G.time - 50; });
    const rig = buildModel('deepspawn'); const a = { type: 'ally', deep: true, name: 'Deepspawn', team: 'p', rig, mesh: rig.root, x: X, z: Z, rot: 0, rad: 0.55, life: 70 + 30 * L, maxLife: 70 + 30 * L, dmg: [5 + 3 * L, 10 + 5 * L], ar: 70 + 28 * L, def: 30 + 12 * L, lvl: p.level, anim: newAnim(), cd: 0, busy: 0, target: null }; a.anim.style = 'claw';
    rig.root.position.set(X, 0, Z); scene.add(rig.root); G.summons.push(a); waterFX(X, Z, 60, 5); FX.ring(X, Z, 0x5ad8ff, 2.5, 0.6); AudioSys.play('raise'); AudioSys.play('frost', 0.5); },
};
function setForm(p, form) {
  if ((p.form || null) === (form || null)) return; scene.remove(p.rig.root);
  if (form) { p.rigNormal = p.rig; const rig = buildHumanoid(MODEL_PRESETS[form]); rig.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); p.rig = rig; }
  else { p.rig = p.rigNormal || buildHumanoid(MODEL_PRESETS[p.cls]); p.rigNormal = null; refreshPlayerGear(p); }
  p.mesh = p.rig.root; scene.add(p.mesh); p.mesh.position.set(p.x, 0, p.z); p.mesh.rotation.y = p.rot; p.form = form || null; waterFX(p.x, p.z, 40, 5);
}
function meleeExtra(t) {
  const p = G.player, lv = p.buffs.leviathan; if (!lv || lv.until < G.time || !t || t.type !== 'monster') return; const v = irnd(p.S.dmg[0], p.S.dmg[1]) * (40 + 5 * lv.L) / 100;
  waterFX(t.x, t.z, 14, 4); for (const m of G.zone.monsters) if (m !== t && !m.dead && Math.hypot(m.x - t.x, m.z - t.z) < 2.4 + m.rad) damageMonster(m, { cold: Math.round(v), chill: 1.5 }, p);
}
function extraProjMesh(P) {
  const mesh = new THREE.Group();
  if (P.kind === 'water') { mk(geo('waterP', () => new THREE.IcosahedronGeometry(0.16, 1).scale(0.8, 0.8, 3)), M('waterM', { color: '#bff4ff', emissive: '#1a9ad0', ei: 1.8, rough: 0.1 }), mesh); glowSprite(0x5ad8ff, 1.1, mesh).material.opacity = 0.7; P.trail = 0x7ae0ff; }
  else if (P.kind === 'ash') { mk(geo('fbcore', () => new THREE.IcosahedronGeometry(0.16, 1)), M('ashM', { color: '#ffb060', emissive: '#ff5a10', ei: 2.6 }), mesh); glowSprite(0xff7a20, 1.2, mesh); P.trail = 0xff8a30; }
  else if (P.kind === 'tear') { mk(geo('iceS', () => new THREE.OctahedronGeometry(0.14, 0).scale(0.7, 0.7, 2.4)), M('tearM', { color: '#e8f8ff', emissive: '#8ad8ff', ei: 2, rough: 0.1 }), mesh); glowSprite(0xbfefff, 1.0, mesh).material.opacity = 0.7; P.trail = 0xdff4ff; }
  else glowSprite(0xffffff, 0.6, mesh);
  return mesh;
}
// ---------- bosses ----------
const BOSS_INTRO = { hollowking: ['The Hollow King rises from his throne of grey stone...', '#ff9a3a'], unwept: ['The Unwept Crown opens eyes that have never once closed...', '#bfefff'] };
function bossSlam(m, col, pktF, r = 3) { const p = G.player, zone = G.zone, tx = p.x, tz = p.z; m.busy = 1.0; m.busyMax = 1.0; m.fired = true; m.anim.state = 'attack'; m.anim.atk = 0; m.anim.style = 'claw';
  FX.telegraph(tx, tz, r, 1.1, col, () => { if (G.zone !== zone || m.dead) return; FX.burst(tx, 0.5, tz, col, 80, 8, { size: 0.5 }); FX.burst(tx, 0.3, tz, 0x3a2a1a, 40, 5, { normal: true, size: 0.4, grav: 12 }); FX.ring(tx, tz, col, r + 0.2, 0.4); AudioSys.play('slam'); G.shake = 0.3; if (Math.hypot(p.x - tx, p.z - tz) < r) damagePlayer(pktF(), m); G.summons.forEach(s => { if (Math.hypot(s.x - tx, s.z - tz) < r) damageAlly(s, pktF(), m); }); }); AudioSys.play('roar', 0.5); }
function bossNova(m, col, R, pktF, proj) { const p = G.player, zone = G.zone, X = m.x, Z = m.z; m.busy = 0.8; m.busyMax = 0.8; m.fired = true; m.anim.state = 'cast'; m.anim.cast = 0;
  FX.telegraph(X, Z, R, 0.9, col, () => { if (G.zone !== zone || m.dead) return; FX.ring(X, Z, col, R, 0.6); for (let i = 0; i < 120; i++) { const a = i / 120 * TAU; FX.add.emit(X, 0.6, Z, Math.cos(a) * 14, rnd(0, 1), Math.sin(a) * 14, col, 0.6, 0.65, 0, 0.6); } if (Math.hypot(p.x - X, p.z - Z) < R) damagePlayer(pktF(), m); G.summons.forEach(s => { if (Math.hypot(s.x - X, s.z - Z) < R) damageAlly(s, pktF(), m); }); });
  if (proj) for (let i = 0; i < proj.n; i++) { const a = i / proj.n * TAU + (m.bossT || 0); spawnProjectile({ kind: proj.kind, team: 'm', owner: m, x: m.x, z: m.z, dx: Math.cos(a), dz: Math.sin(a), speed: proj.speed || 10, life: 2.2, y: 1.4, pkt: proj.pkt() }); } }
function meteor(m, x, z, col, pktF, r = 2.2, delay = 1.1) { const p = G.player, zone = G.zone; FX.telegraph(x, z, r, delay, col, () => { if (G.zone !== zone || m.dead) return; FX.add.emit(x + 2, 9, z - 2, -12, -40, 12, col, 0.9, 0.22, 0, 0); FX.burst(x, 0.4, z, col, 50, 7, { size: 0.45 }); FX.ring(x, z, col, r, 0.35); FX.decal(x, z, 'scorch'); AudioSys.play('boom', 0.6, x, z); if (Math.hypot(p.x - x, p.z - z) < r) damagePlayer(pktF(), m); }); }
function kingLogic(m, dt) {
  const p = G.player, zone = G.zone, hp = m.life / m.maxLife; m.bossT = (m.bossT || 0) + dt; m.phase = m.phase || 1; const lv = m.lvl;
  const ashF = () => ({ phys: irnd(m.dmg[0], m.dmg[1]), fire: irnd(lv * 2, lv * 4) });
  if (m.phase === 1 && hp < 0.66) { m.phase = 2; m.immune = true; const [cx, cz] = zone.bossCenter; FX.burst(m.x, 1.5, m.z, 0xff9a3a, 80, 6); m.x = cx; m.z = cz - 2; FX.ring(m.x, m.z, 0xff9a3a, 8, 1); AudioSys.play('roar'); G.shake = 0.5;
    toast('The Hollow King draws the stone to himself. Break his three Crownwardens!', '#ff9a3a'); m.wards = [];
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, X = cx + Math.cos(a) * 7, Z = cz + Math.sin(a) * 7; const w = spawnMonster(zone, 'stonehusk', X, Z, lv, { name: 'Crownwarden', champ: true, mods: ['stoneflesh'], tag: 'kingward' }); w.state = 'chase'; w.aggro = 40; m.wards.push(w); FX.burst(X, 1, Z, 0xc8c0a0, 40, 4, { normal: true, size: 0.5, grav: 6 }); }
    m.shieldFx = glowSprite(0xff9a3a, 7, m.rig.root, 2.2); m.shieldFx.material.opacity = 0.35; }
  if (m.phase === 2) {
    m.busy = 0.35; m.busyMax = 0.35; m.fired = true; m.anim.state = 'cast'; m.anim.cast = (m.bossT % 1);
    m.meteorT = (m.meteorT ?? 1) - 0.35; if (m.meteorT <= 0) { m.meteorT = 1.8; meteor(m, p.x + rnd(-1, 1), p.z + rnd(-1, 1), 0xff7a20, ashF); }
    if (m.wards.every(w => w.dead)) { m.phase = 3; m.immune = false; if (m.shieldFx) { m.shieldFx.parent.remove(m.shieldFx); m.shieldFx = null; } m.spd *= 1.25; m.rig.root.scale.multiplyScalar(1.08); m.busy = 0; FX.burst(m.x, 2, m.z, 0xff5a10, 140, 9, { size: 0.6 }); FX.ring(m.x, m.z, 0xff5a10, 10, 1); AudioSys.play('roar'); G.shake = 0.6; toast('The Hollow King\'s crown cracks! He is vulnerable, and furious.', '#ff5a3a'); }
    return 1;
  }
  const enr = m.phase === 3 ? 1.4 : 1; m.slamT = (m.slamT ?? 3) - dt; m.novaT = (m.novaT ?? 7) - dt; m.rainT = (m.rainT ?? 5) - dt;
  if (m.slamT <= 0) { m.slamT = 5.5 / enr; bossSlam(m, 0xff9a3a, ashF, 3.2); return enr; }
  if (m.novaT <= 0) { m.novaT = 9 / enr; AudioSys.play('fire'); bossNova(m, 0xff7a20, 8.5, () => ({ fire: lv * 6, phys: lv * 2 }), { n: m.phase === 3 ? 14 : 8, kind: 'ash', speed: 9, pkt: () => ({ fire: lv * 4, phys: lv }) }); return enr; }
  if (m.phase === 3 && m.rainT <= 0) { m.rainT = 3.2; for (let i = 0; i < 4; i++) meteor(m, p.x + rnd(-3.5, 3.5), p.z + rnd(-3.5, 3.5), 0xff5a10, ashF, 2, 1.2 + i * 0.15); }
  return enr;
}
function unweptLogic(m, dt) {
  const p = G.player, zone = G.zone, hp = m.life / m.maxLife; m.bossT = (m.bossT || 0) + dt; const lv = m.lvl; const tearF = () => ({ magic: irnd(m.dmg[0], m.dmg[1]), cold: irnd(lv * 2, lv * 3), chill: 2 });
  if (!m.p2 && hp < 0.7) { m.p2 = true; toast('The mourners come. They have been waiting so long.', '#bfefff'); AudioSys.play('bell'); }
  if (!m.p3 && hp < 0.35) { m.p3 = true; m.immune = true; m.spd *= 1.3; toast('The Unwept Crown weeps at last, and the tears are blades!', '#bfefff'); AudioSys.play('roar'); G.shake = 0.6;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; meteor(m, m.x + Math.cos(a) * 5, m.z + Math.sin(a) * 5, 0x8ad8ff, tearF, 2.4, 1.0 + i * 0.12); } later(4.5, () => { m.immune = false; }); }
  if (m.p2) { m.mournT = (m.mournT ?? 1) - dt; if (m.mournT <= 0) { m.mournT = 18; const alive = zone.monsters.filter(o => !o.dead && o.tag === 'mourner').length; for (let i = alive; i < 4; i++) { const a = Math.random() * TAU, X = m.x + Math.cos(a) * 4, Z = m.z + Math.sin(a) * 4; if (!circleFree(X, Z, 0.5)) continue; const w = spawnMonster(zone, 'wraith', X, Z, lv - 2, { name: 'Mourner', champ: true, mods: ['rimebound'], tag: 'mourner' }); w.state = 'chase'; w.aggro = 40; FX.burst(X, 1, Z, 0xbfefff, 30, 3); } } }
  const enr = m.p3 ? 1.45 : 1; m.blinkT = (m.blinkT ?? 9) - dt; m.spiralT = (m.spiralT ?? 3) - dt; m.novaT = (m.novaT ?? 7) - dt; m.slamT = (m.slamT ?? 4) - dt;
  if (m.blinkT <= 0) { m.blinkT = 10 / enr; for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, d = rnd(3, 5), X = p.x + Math.cos(a) * d, Z = p.z + Math.sin(a) * d; if (circleFree(X, Z, m.rad)) { FX.burst(m.x, 2, m.z, 0xbfefff, 60, 5); m.x = X; m.z = Z; FX.burst(X, 2, Z, 0xbfefff, 60, 5); AudioSys.play('tele'); break; } } return enr; }
  if (m.spiralT <= 0) { m.spiralT = 3.2 / enr; m.busy = 0.6; m.busyMax = 0.6; m.fired = true; m.anim.state = 'cast'; m.anim.cast = 0; const n = m.p3 ? 16 : 10, base = m.bossT * 0.7; AudioSys.play('frost', 0.8);
    for (let w = 0; w < 2; w++) later(w * 0.35, () => { if (G.zone !== zone || m.dead) return; for (let i = 0; i < n; i++) { const a = i / n * TAU + base + w * 0.2; spawnProjectile({ kind: 'tear', team: 'm', owner: m, x: m.x, z: m.z, dx: Math.cos(a), dz: Math.sin(a), speed: 9, life: 2.4, y: 1.6, pkt: { magic: lv * 3, cold: lv * 2, chill: 1 } }); } }); return enr; }
  if (m.novaT <= 0) { m.novaT = 8 / enr; bossNova(m, 0x8ad8ff, 7.5, tearF); return enr; }
  if (m.slamT <= 0) { m.slamT = 5 / enr; bossSlam(m, 0xbfefff, tearF, 3); return enr; }
  return enr;
}
const BOSS_AI = { hollowking: kingLogic, unwept: unweptLogic };
const BOSS_KILL = {
  hollowking(m) { const p = G.player, zone = G.zone; if ((p.quests.king || 0) <= 1) p.quests.king = 2;
    const nd = Math.min(DIFFS.length - 1, (p.difficulty || 0) + 1); if (nd > (p.maxDiff || 0)) { p.maxDiff = nd; later(2.5, () => toast(`${DIFFS[nd].name} difficulty is unlocked. Choose it at any town wayshrine.`, DIFFS[nd].col)); }
    toast('The Hollow King crumbles into grey dust!', '#ff9a3a'); AudioSys.play('quest'); FX.burst(m.x, 2, m.z, 0xffb060, 220, 10, { size: 0.6, life: 1.5 }); FX.ring(m.x, m.z, 0xff9a3a, 14, 1.4); G.shake = 0.7;
    later(1.5, () => { if (G.zone === zone) makeObject(zone, { k: 'portal', x: zone.bossCenter[0], z: zone.bossCenter[1] + 4, label: 'Rift to Stillhold', permanent: true }); }); saveGame(); },
  unwept(m) { const p = G.player, zone = G.zone; p.unwept = (p.unwept || 0) + 1; toast('The Unwept Crown is mourned at last. Its tears turn to jewels.', '#bfefff'); AudioSys.play('quest'); AudioSys.play('bell'); FX.burst(m.x, 2, m.z, 0xbfefff, 240, 10, { size: 0.6, life: 1.6 }); FX.ring(m.x, m.z, 0xbfefff, 14, 1.4);
    zone.monsters.forEach(o => { if (!o.dead && o.tag === 'mourner') killMonster(o, p); });
    later(1.5, () => { if (G.zone === zone) makeObject(zone, { k: 'portal', x: zone.bossCenter[0], z: zone.bossCenter[1] + 4, label: 'Rift to Cinderwatch', permanent: true }); }); saveGame(); },
};
const TAG_KILL = {
  shepherd() { const p = G.player; if ((p.quests.shepherd || 0) <= 1) { p.quests.shepherd = 2; toast('Quest updated: Thessaly, the Grey Shepherd, is dead.', '#c9a463'); AudioSys.play('quest'); } },
  guardian() { const p = G.player; if (G.rift && G.rift.map) { p.atlas = (p.atlas || 0) + 1; } },
};
function spawnSpecialPack(z, P) {
  if (P.special === 'shepherd') { const s = spawnMonster(z, 'lichenseer', P.x, P.z, P.lvl + 1, { name: 'Thessaly, the Grey Shepherd', unique: true, mods: ['stoneflesh', 'swift'], tag: 'shepherd' }); s.rig.root.scale.multiplyScalar(1.25);
    for (let i = 0; i < P.n; i++) spawnMonster(z, i % 3 === 2 ? 'stonehusk' : 'basilisk', P.x + rnd(-2.5, 2.5), P.z + rnd(-2.5, 2.5), P.lvl, { minionOf: s }); }
}
// ---------- drops ----------
function extraDrops(m) {
  const p = G.player, lvl = m.lvl, z = G.zone;
  const drop = (it, f = 1) => spawnLoot(it, m.x, m.z, 0, f);
  if (chance(m.boss ? 0.6 : m.unique ? 0.07 : m.champ ? 0.03 : 0.006)) drop(makeLorePage());
  if (chance(m.boss ? 0.5 : m.unique ? 0.12 : m.champ ? 0.06 : 0.018)) drop(makeCharm(null, lvl));
  if (lvl >= 12 && chance(m.unique ? 0.05 : 0.005)) drop(makeMap(Math.max(1, Math.round((lvl - 8) / 2) + irnd(-1, 1))));
  if (m.tag === 'guardian' && G.rift) { const T = G.rift.tier; drop(makeMap(T + (chance(0.4) ? 1 : 0), G.rift.theme || null), 2); if (chance(0.5)) drop(makeMap(T, null), 2); if (chance(0.08)) drop(makeFrag(pick(Object.keys(FRAGS))), 2); if (G.rift.map) { drop(genGear(lvl + 1, 250, 'rare'), 2); drop(makeCharm(null, lvl), 2); } }
  if (m.boss) { const fk = { matriarch: 'thorns', regent: 'glass', hollowking: 'ash' }[m.kind]; if (fk) later(0.9, () => { if (G.zone === z) drop(makeFrag(fk), 2.5); });
    if (m.kind === 'hollowking') [genGear(lvl + 2, 300, 'unique'), genGear(lvl + 2, 300, 'set'), makeRune(pick(['velk', 'drath'])), makeCharm(3, lvl)].forEach((it, i) => later(1.1 + i * 0.1, () => { if (G.zone === z) drop(it, 2.5); }));
    if (m.kind === 'unwept') { const us = ['crownunwept', 'tearunwept']; const uid = pick(us), u = UNIQUES.find(x => x.id === uid); const ui = newItem(u.base, { ilvl: 34 }); makeUnique(ui, u);
      [ui, genGear(lvl, 400, 'unique'), genGear(lvl, 400, 'unique'), genGear(lvl, 400, 'set'), makeRune('drath'), makeRune('velk'), makeCharm(3, lvl), makeCharm(2, lvl)].forEach((it, i) => later(1.1 + i * 0.1, () => { if (G.zone === z) drop(it, 2.5); })); } }
}
// ---------- usable items ----------
const ITEM_USE = {
  lorepage(it, grid) { const p = G.player; grid.remove(it); const first = !p.lore[it.page]; p.lore[it.page] = 1; recalc(p); AudioSys.play('quest', 0.6); showLore(it.page, first); saveGame(); },
  riftmap(it, grid) { if (G.zone.id === 'rift' && G.rift && !G.rift.done) { toast('Finish this rift before opening another.', '#9a968e'); AudioSys.play('error'); return; } grid.remove(it); UI.closeAll(); const M_ = it.map; toast(`The map unfolds into a ${RIFT_THEMES[M_.theme].name}.`, '#d070ff'); startRift(M_.tier, { mods: M_.mods, theme: M_.theme }); },
  hollowsigil(it, grid) { if (!ZONES[G.zone.id].safe) { toast('The sigil only answers within a town\'s wards.', '#9a968e'); AudioSys.play('error'); return; } grid.remove(it); UI.closeAll(); const p = G.player;
    if (G.zones.vault) { if (G.zones.vault.group) scene.remove(G.zones.vault.group); delete G.zones.vault; }
    const x = p.x + Math.sin(p.rot) * 2.2, z = p.z + Math.cos(p.rot) * 2.2, X = circleFree(x, z, 0.6) ? x : p.x + 1.5, Z = circleFree(x, z, 0.6) ? z : p.z;
    const o = makeObject(G.zone, { k: 'portal', x: X, z: Z, to: 'vault', secret: true, label: 'The Weeping Vault' }); o.mesh.traverse(c => { if (c.material && c.material.uniforms && c.material.uniforms.col) c.material.uniforms.col.value.setHex(0xbfefff); });
    FX.ring(X, Z, 0xbfefff, 3, 1); FX.burst(X, 1.5, Z, 0xbfefff, 80, 5); AudioSys.play('portal'); AudioSys.play('bell'); toast('The Hollow Sigil shatters, and a door of tears opens.', '#bfefff'); saveGame(); },
};
function showLore(i, first) { const el = $('#pDialog'); const n = Object.keys(G.player.lore).length;
  el.innerHTML = `<button class="x" data-close>×</button><div class="dlg"><div class="who">${esc(LORE[i][0])}</div><p style="font-style:italic;color:#d8c8a8">${esc(LORE[i][1])}</p><p class="g" style="color:var(--dim);font-size:13px">${first ? 'Added to your journal. ' : ''}${n} of ${LORE.length} pages found.${loreNext(n)}</p><div class="opts"><button class="btn" data-a="bye">Close</button></div></div>`;
  el.querySelector('[data-close]').onclick = () => UI.close('dialog'); el.querySelector('[data-a]').onclick = () => UI.close('dialog'); UI.open('dialog'); }
function loreNext(n) { const k = Object.keys(LORE_BONUS).map(Number).find(k => k > n); return k ? ` Next bonus at ${k}: ${modLines(LORE_BONUS[k]).join(', ')}.` : ' Every bonus is yours.'; }
function journalHTML() { const p = G.player, n = Object.keys(p.lore || {}).length;
  return achHTML() + `<h2 style="margin-top:14px">Journal</h2><div style="font-size:13px;color:var(--dim);margin-bottom:6px">${n} of ${LORE.length} pages.${loreNext(n)}</div>` + Object.entries(LORE_BONUS).map(([k, b]) => `<div style="font-size:13px;color:${n >= +k ? '#9aff9a' : '#666'}">${k} pages: ${modLines(b).join(', ')}</div>`).join('') +
    `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px">${LORE.map((L, i) => p.lore[i] ? `<button class="btn" data-lore="${i}" style="padding:4px 8px;font-size:12px">${esc(L[0])}</button>` : `<span style="padding:4px 8px;font-size:12px;color:#555;border:1px dashed #3a2d1c">?</span>`).join('')}</div>` +
    `<div style="font-size:13px;color:var(--dim);margin-top:10px">Map rifts sealed: <b style="color:#d070ff">${p.atlas || 0}</b>${p.unwept ? ` · Unwept Crown mourned ${p.unwept}×` : ''}</div>`; }
function bindJournal(el) { el.querySelectorAll('[data-lore]').forEach(b => b.onclick = () => showLore(+b.dataset.lore, false)); }
// ---------- peddler ----------
function peddlerStock(g) { const p = G.player, lv = Math.max(4, p.level + 2);
  const add = it => { if (it) g.autoAdd(it); };
  for (let i = 0; i < 3; i++) add(genGear(lv, 150, 'rare')); add(genGear(lv, 200, chance(0.5) ? 'set' : 'unique')); for (let i = 0; i < 3; i++) add(makeCharm(null, lv)); if ((p.riftMax || 0) >= 1) add(makeMap(Math.max(1, p.riftMax), null)); if (chance(0.3)) add(makeLorePage());
  g.items.forEach(e => { e.it.peddler = true; }); }
// ---------- events ----------
function planEvents(z, floorTiles, far, act) {
  const S = z.spec; const kinds = ['ev_caravan', 'ev_altar']; const n = chance(0.5) ? 2 : 1; const used = [];
  const spot = minD => { for (let i = 0; i < 300; i++) { const [x, y] = pick(floorTiles); if (!far(x, y, minD)) continue; let ok = true; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2; dx++) if (!isWalk(z, x + dx, y + dy)) { ok = false; break; } if (!ok) continue; if (used.some(u => Math.hypot(u[0] - x, u[1] - y) < 14)) continue; if (S.packs.some(P => Math.hypot(P.x - tw(x), P.z - tw(y)) < 9)) continue; used.push([x, y]); return [x, y]; } return null; };
  const ks = kinds.sort(() => Math.random() - 0.5).slice(0, n);
  for (const k of ks) { const s = spot(18); if (!s) continue; S.objects.push({ k, x: tw(s[0]), z: tw(s[1]), rot: Math.random() * TAU, act }); for (let dx = -1; dx <= 1; dx++) block(z, s[0] + dx, s[1]); }
  if (chance(0.4)) { const s = spot(12); if (s) S.npcs.push({ k: 'peddler', name: 'Mott the Peddler', role: 'peddler', act, x: tw(s[0]), z: tw(s[1]), rot: Math.random() * TAU }); }
}
function extraObject(o, s) {
  const g = new THREE.Group();
  if (s.k === 'ev_caravan') { const c = buildProp('cart'); g.add(c); const cr = buildProp('crate'); cr.position.set(1.3, 0, 0.6); g.add(cr); const cr2 = buildProp('crate'); cr2.position.set(-1.2, 0, -0.5); cr2.rotation.y = 0.5; g.add(cr2); const b = buildProp('barrel'); b.position.set(0.2, 0, 1.2); g.add(b); const t = buildProp('torchpole'); t.position.set(-1.4, 0, 1.0); g.add(t); g.userData.flame = true; o.label = 'Stranded Caravan'; o.rad = 1.6; }
  else if (s.k === 'ev_altar') { const st = M('altarM', { tex: 'rock', color: '#4a4040' }); mk(geo('altarB', () => jitterGeo(new THREE.BoxGeometry(1.8, 0.9, 1.1), 0.05, 4)), st, g, 0, 0.45, 0); mk(geo('altarT', () => new THREE.BoxGeometry(2.0, 0.15, 1.3)), st, g, 0, 0.95, 0);
    const cr = mk(geo('altarC', () => new THREE.OctahedronGeometry(0.32, 0).scale(1, 1.8, 1)), M('altarCr', { color: '#ff3040', emissive: '#c00010', ei: 2.5, rough: 0.2 }), g, 0, 1.7, 0); g.userData.crystal = cr; const gl = glowSprite(0xff2030, 2.4, g, 1.7); g.userData.glow = gl;
    for (const x of [-0.8, 0.8]) { const c = buildProp('brazier'); c.position.set(x * 1.6, 0, 0.9); c.scale.setScalar(0.7); g.add(c); } o.label = 'Cursed Altar'; o.rad = 1.3; }
  return g;
}
const OBJ_USE = {
  ev_caravan(o) { if (o.used) { toast(o.done ? 'The caravan has moved on, grateful.' : 'The caravan is already under attack!', '#9a968e'); return; } startEvent(o, 'caravan'); },
  ev_altar(o) { if (o.used) { toast(o.done ? 'The altar is cold now.' : 'The altar is already awake!', '#9a968e'); return; } startEvent(o, 'altar'); },
};
function evLevel() { const z = ZONES[G.zone.id]; return (z.mlvl ? z.mlvl[1] : 3) + (DIFFS[G.player.difficulty || 0] || DIFFS[0]).lvl; }
function evKinds() { const id = G.zone.id; return id === 'weald' ? ['stonehusk', 'basilisk', 'lichenseer'] : id === 'barrens' ? ['saltwight', 'scuttler', 'glassling', 'stalker'] : ['ashling', 'stalker', 'mirelurch', 'spinehog']; }
function startEvent(o, kind) {
  if (G.event) { toast('Finish the trouble you already started.', '#9a968e'); return; }
  o.used = true; G.event = { kind, o, wave: 0, waves: 3, t: 0, next: kind === 'caravan' ? 2 : 1.5, mobs: [], zoneId: G.zone.id, away: 0 };
  if (kind === 'caravan') { toast('"Raiders! Keep them off the wagons!" Defend the caravan and stay close to it.', '#ffc060'); AudioSys.play('bell'); }
  else { toast('The altar drinks your blood and screams. Survive what answers.', '#ff4050'); AudioSys.play('roar', 0.6); FX.burst(o.x, 1.7, o.z, 0xff2030, 80, 5); FX.ring(o.x, o.z, 0xff2030, 6, 0.8); }
}
function spawnWave(ev) {
  const o = ev.o, lv = evLevel(), kinds = evKinds(), z = G.zone; ev.wave++; ev.mobs = [];
  const at = () => { for (let i = 0; i < 30; i++) { const a = Math.random() * TAU, d = rnd(7, 11), X = o.x + Math.cos(a) * d, Z = o.z + Math.sin(a) * d; if (circleFree(X, Z, 0.6) && walkW(X, Z)) return [X, Z]; } return [o.x + rnd(-3, 3), o.z + rnd(-3, 3)]; };
  if (ev.kind === 'caravan') { const n = 4 + ev.wave * 2; for (let i = 0; i < n; i++) { const [X, Z] = at(); const m = spawnMonster(z, pick(kinds), X, Z, lv); m.state = 'chase'; m.aggro = 40; ev.mobs.push(m); FX.burst(X, 0.6, Z, 0x8a6a4a, 15, 3, { normal: true }); } if (ev.wave === 3) { const [X, Z] = at(); const u = spawnMonster(z, pick(kinds), X, Z, lv + 1, { name: pick(UNIQUE_NAMES_A) + ' the Raider', unique: true, mods: [pick(Object.keys(CHAMP_MODS))] }); u.state = 'chase'; u.aggro = 40; ev.mobs.push(u); } }
  else { const md = pick(Object.keys(CHAMP_MODS)); const n = 2 + ev.wave; for (let i = 0; i < n; i++) { const [X, Z] = at(); const m = spawnMonster(z, pick(kinds), X, Z, lv, { champ: true, mods: [md] }); m.state = 'chase'; m.aggro = 40; ev.mobs.push(m); FX.burst(X, 1, Z, 0xff2030, 30, 4); FX.ring(X, Z, 0xff2030, 2, 0.5); } if (ev.wave === 3) { const [X, Z] = at(); const u = spawnMonster(z, pick(kinds), X, Z, lv + 2, { name: pick(UNIQUE_NAMES_A) + ', Altar-Bound', unique: true, mods: [md, pick(Object.keys(CHAMP_MODS))] }); u.state = 'chase'; u.aggro = 40; ev.mobs.push(u); } AudioSys.play('roar', 0.5); }
  toast(`Wave ${ev.wave} of ${ev.waves}!`, ev.kind === 'caravan' ? '#ffc060' : '#ff4050');
}
function finishEvent(ev, ok) {
  const o = ev.o, p = G.player, lv = evLevel(); G.event = null; o.done = true;
  if (!ok) { toast(ev.kind === 'caravan' ? 'The caravan was overrun. Its wagons burn.' : 'The altar\'s hunger fades, unfed.', '#d2423a'); o.label = ev.kind === 'caravan' ? 'Burnt Caravan' : 'Dormant Altar'; return; }
  p.evDone = (p.evDone || 0) + 1; AudioSys.play('quest'); FX.burst(o.x, 1.5, o.z, ev.kind === 'caravan' ? 0xffd060 : 0xff4050, 120, 6, { size: 0.5 });
  const items = ev.kind === 'caravan' ? [genGear(lv, 150, 'rare'), genGear(lv, 120), genGear(lv, 120), chance(0.6) ? makeCharm(null, lv) : newItem('rpot'), newItem('rpot'), newItem('scroll')] : [genGear(lv + 1, 200, chance(0.3) ? (chance(0.5) ? 'unique' : 'set') : 'rare'), genGear(lv + 1, 200, 'rare'), makeRune(pick(RUNE_ORDER.filter(k => RUNES[k].lvl <= lv + 2))), chance(0.5) ? makeLorePage() : makeCharm(null, lv), makeShard(pick(Object.keys(SHARDS)), lv >= 18 ? 3 : 2)];
  items.forEach((it, i) => later(i * 0.12, () => { if (G.zone && G.zone.id === ev.zoneId) spawnLoot(it, o.x, o.z, 0, 1.5); }));
  for (let i = 0; i < 3; i++) spawnLoot(null, o.x, o.z, Math.round(lv * irnd(40, 90)), 1.5);
  if (ev.kind === 'caravan') { toast('"You saved us! Take what you can carry."', '#ffc060'); o.label = 'Grateful Caravan'; }
  else { p.buffs.expshrine = { until: G.time + 180 }; toast('The altar is sated. Its blessing quickens your growth (+50% experience for 3 minutes).', '#ff7080'); o.label = 'Sated Altar'; if (o.mesh.userData.glow) o.mesh.userData.glow.visible = false; if (o.mesh.userData.crystal) o.mesh.userData.crystal.material = M('spent', { color: '#333' }); }
}
function updateEvent(dt) {
  const ev = G.event; if (!ev) return; if (G.zone.id !== ev.zoneId) return; ev.t += dt; const p = G.player, o = ev.o;
  const alive = ev.mobs.filter(m => !m.dead).length;
  if (ev.kind === 'caravan') { const d = Math.hypot(p.x - o.x, p.z - o.z); if (d > 16) { ev.away += dt; if (ev.away > 7) return finishEvent(ev, false); } else ev.away = Math.max(0, ev.away - dt); }
  if (p.dead) return finishEvent(ev, false);
  if (ev.wave < ev.waves && (ev.t >= ev.next && (alive === 0 || ev.t - ev.waveT > 30))) { ev.waveT = ev.t; spawnWave(ev); ev.next = ev.t + 3; }
  else if (ev.wave >= ev.waves && alive === 0) finishEvent(ev, true);
  if (o.mesh.userData.crystal) { o.mesh.userData.crystal.rotation.y += dt * 3; }
  if (Math.random() < 0.5) FX.add.emit(o.x + rnd(-1, 1), rnd(0.5, 2), o.z + rnd(-1, 1), 0, 1.2, 0, ev.kind === 'caravan' ? 0xffc060 : 0xff3040, 0.25, 0.8);
}
function evBar() { let b = $('#evbar'); if (!b) { b = document.createElement('div'); b.id = 'evbar'; b.hidden = true; $('#app').appendChild(b); } return b; }
// ---------- pet ----------
function spawnPet() { if (G.pet) { scene.remove(G.pet.mesh); G.pet = null; } const p = G.player; if (!p || !p.petOn) return;
  const g = new THREE.Group(); mk(geo('petB', () => new THREE.IcosahedronGeometry(0.15, 1)), M('petM', { color: '#ffd080', emissive: '#ff7a20', ei: 2.4 }), g);
  for (const s of [-1, 1]) { const e = mk(geo('petE', () => new THREE.ConeGeometry(0.05, 0.16, 5)), M('petM', { color: '#ffd080', emissive: '#ff7a20', ei: 2.4 }), g, s * 0.08, 0.15, 0); e.rotation.z = -s * 0.4; }
  for (const s of [-1, 1]) mk(geo('petEye', () => new THREE.SphereGeometry(0.025, 6, 6)), M('petEye', { color: '#200a00' }), g, s * 0.055, 0.03, 0.13);
  glowSprite(0xff8a30, 1.2, g).material.opacity = 0.75; g.position.set(p.x + 1, 1.2, p.z); scene.add(g); G.pet = { mesh: g, x: p.x + 1, z: p.z, t: 0, target: null }; }
function togglePet() { const p = G.player; if (!p) return; p.petOn = !p.petOn; if (p.petOn) spawnPet(); else if (G.pet) { scene.remove(G.pet.mesh); G.pet = null; } toast(p.petOn ? 'Cinderkit flits back to your side.' : 'Cinderkit curls up to sleep in your pack.', '#ffb060'); AudioSys.play('click'); }
function petWants(L) { if (L.petSkip) return false; if (L.gold) return true; const it = L.it; if (!it) return false; const B = BASES[it.base]; return B.slot === 'potion' || it.base === 'scroll' || it.base === 'key'; }
function updatePet(dt) {
  const P = G.pet, p = G.player; if (!P || !p) return; P.t += dt;
  if (P.target && !G.zone.loot.includes(P.target)) P.target = null;
  if (!P.target) { P.scanT = (P.scanT || 0) - dt; if (P.scanT <= 0) { P.scanT = 0.3; let bd = 11; for (const L of G.zone.loot) { if (L.t < L.flight || !petWants(L)) continue; const d = Math.hypot(L.x - p.x, L.z - p.z); if (d < bd) { bd = d; P.target = L; } } } }
  const tx = P.target ? P.target.x : p.x + Math.sin(P.t * 1.3) * 1.1 - 0.7, tz = P.target ? P.target.z : p.z + Math.cos(P.t * 1.3) * 1.1 - 0.7;
  const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz); if (d > 30) { P.x = p.x; P.z = p.z; } else if (d > 0.02) { const s = Math.min(d, (P.target ? 12 : Math.max(2, d * 3)) * dt); P.x += dx / d * s; P.z += dz / d * s; }
  if (P.target && d < 0.4) { const L = P.target; P.target = null;
    if (L.gold) pickupLoot(L); else { const it = L.it; if (addToBelt(it) || p.inv.autoAdd(it)) { G.zone.group.remove(L.mesh); G.zone.loot = G.zone.loot.filter(x => x !== L); AudioSys.play('pickup', 0.6); UI.dirty = true; } else L.petSkip = true; }
    FX.burst(P.x, 0.8, P.z, 0xffc060, 12, 2, { size: 0.2, life: 0.4 }); }
  P.mesh.position.set(P.x, 1.15 + Math.sin(P.t * 4) * 0.12 - (P.target && d < 2 ? 0.5 : 0), P.z); P.mesh.rotation.y = Math.atan2(dx, dz);
  if (Math.random() < 0.4) FX.add.emit(P.x + rnd(-.08, .08), P.mesh.position.y - 0.05, P.z + rnd(-.08, .08), rnd(-.2, .2), rnd(-0.3, 0.3), rnd(-.2, .2), 0xff9a40, 0.12, 0.5);
}
// ---------- per-frame and zone hooks ----------
let charmSig = '', charmT = 0;
function updateExtras(dt) {
  const p = G.player; if (!p) return;
  updateEvent(dt); updatePet(dt); updateV6(dt);
  if (p.form && !(p.buffs.leviathan && p.buffs.leviathan.until > G.time)) { setForm(p, null); recalc(p); toast('The leviathan shape slips away.', '#7ae8ff'); }
  charmT -= dt; if (charmT <= 0) { charmT = 0.5; const sig = p.inv.items.filter(e => BASES[e.it.base].charm).map(e => e.it.id).join(','); if (sig !== charmSig) { charmSig = sig; recalc(p); UI.dirty = true; } }
  const b = evBar(), ev = G.event; if (ev && G.zone.id === ev.zoneId) { b.hidden = false; const alive = ev.mobs.filter(m => !m.dead).length; const h = `<b>${ev.kind === 'caravan' ? 'Defend the Caravan' : 'The Cursed Altar'}</b> · wave ${ev.wave} of ${ev.waves}${ev.wave ? ` · ${alive} foes left` : ' · they are coming'}${ev.kind === 'caravan' && ev.away > 0.5 ? ` · <span style="color:#ff6050">return to the wagons!</span>` : ''}`; if (h !== b._h) { b._h = h; b.innerHTML = h; } } else if (!b.hidden) b.hidden = true;
}
function onZoneEnter(z) {
  try { trimZones(z); } catch (e) { console.warn('trimZones', e); }
  if (G.event && G.event.zoneId !== z.id) { const ev = G.event; finishEvent(ev, false); }
  if (G.pet) { const p = G.player; G.pet.x = p.x + 0.8; G.pet.z = p.z; G.pet.target = null; }
  if (!z.evToast && !ZONES[z.id].safe) { z.evToast = true; const evs = z.objects.filter(o => o.k && o.k.startsWith('ev_')).map(o => o.label.toLowerCase()); const ped = z.npcs.some(n => n.role === 'peddler'); if (evs.length || ped) later(2.5, () => { if (G.zone === z) toast(`Something stirs here: ${[...evs.map(e => 'a ' + e.replace('stranded ', 'stranded ')), ...(ped ? ['a wandering peddler'] : [])].join(', ')}.`, '#ffc060'); }); }
}
window.__V = { makeCharm, makeMap, makeLorePage, makeFrag, startEvent, setForm, spawnPet, ITEM_USE, OBJ_USE, LORE, RIFT_THEMES, extraTransmute, peddlerStock, journalHTML }; // debug hooks
