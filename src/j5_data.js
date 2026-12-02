
// ===================== GAME DATA (all original names) =====================
const CLASSES = {
  warden: { name: 'Warden', blurb: 'An oath-sworn keeper of the ember. Heavy steel, a war-hymn, and a spinning storm of blades.', base: { str: 30, dex: 20, vit: 25, ene: 10 }, life: 62, lifeLvl: 2.5, lifeVit: 4, mana: 10, manaLvl: 1, manaEne: 1, stam: 92, stamVit: 1, start: ['hatchet', 'buckler', 'jerkin'], first: 'cleave', branches: ['Steel', 'War Hymns', 'Mastery'] },
  emberwitch: { name: 'Emberwitch', blurb: 'A kiln-born sorceress who bargains with fire and frost, and steps through the veil between places.', base: { str: 10, dex: 25, vit: 10, ene: 35 }, life: 40, lifeLvl: 1, lifeVit: 2, mana: 35, manaLvl: 2, manaEne: 2, stam: 74, stamVit: 1, start: ['ashstaff'], first: 'cinder', branches: ['Pyre', 'Rime', 'Veil'] },
  bonebinder: { name: 'Bonebinder', blurb: 'A grave-speaker who raises the slain as thralls, hurls lances of marrow and rots the flesh of foes.', base: { str: 15, dex: 25, vit: 15, ene: 25 }, life: 45, lifeLvl: 1.5, lifeVit: 2, mana: 25, manaLvl: 2, manaEne: 2, stam: 79, stamVit: 1, start: ['bonewand', 'buckler'], first: 'marrowlance', branches: ['Marrow', 'Grave', 'Hexes'] },
};
const SKILLS = {
  attack: { name: 'Strike', cls: null, type: 'active', mana: () => 0, melee: true, desc: () => 'Strike with your weapon, or loose an arrow with a bow.' },
  portal: { name: 'Rift Scroll', cls: null, type: 'active', mana: () => 0, desc: () => 'Read a Rift Scroll to open a gate back to Cinderwatch.' },
  cleave: { name: 'Cleave', cls: 'warden', branch: 0, row: 0, req: 1, type: 'active', melee: true, mana: l => 2 + l * 0.25, desc: l => `A brutal weapon strike: +${60 + 18 * l}% damage and +${20 + 10 * l}% attack rating.` },
  tempest: { name: 'Tempest Spin', cls: 'warden', branch: 0, row: 1, req: 3, pre: 'cleave', type: 'active', mana: l => 10 + l * 0.5, desc: l => `Spin toward a point, striking every nearby foe for ${80 + 10 * l}% weapon damage several times.` },
  warhymn: { name: 'War Hymn', cls: 'warden', branch: 1, row: 0, req: 1, type: 'active', mana: () => 12, desc: l => `Bellow a hymn of the Ember Wardens: +${20 + 5 * l}% maximum life and mana for ${30 + 10 * l} seconds, shared with allies.` },
  ironskin: { name: 'Iron Skin', cls: 'warden', branch: 1, row: 1, req: 4, pre: 'warhymn', type: 'passive', desc: l => `Passive: +${20 + 12 * l}% defense and +${2 * l}% to all resistances.` },
  blademastery: { name: 'Blade Mastery', cls: 'warden', branch: 2, row: 0, req: 1, type: 'passive', desc: l => `Passive: +${20 + 10 * l}% weapon damage and +${10 + 8 * l}% attack rating.` },
  unbroken: { name: 'Unbroken', cls: 'warden', branch: 2, row: 1, req: 6, pre: 'blademastery', type: 'passive', desc: l => `Passive: +${5 + 3 * l}% maximum life and ${l} life regenerated per second.` },
  cinder: { name: 'Cinder Orb', cls: 'emberwitch', branch: 0, row: 0, req: 1, type: 'active', mana: l => 5 + l * 0.6, desc: l => `Hurl an orb that bursts for ${2 + 4 * l}-${5 + 7 * l} fire damage in a small radius.` },
  pyrelore: { name: 'Pyre Lore', cls: 'emberwitch', branch: 0, row: 1, req: 4, pre: 'cinder', type: 'passive', desc: l => `Passive: +${18 * l}% damage to fire spells.` },
  rime: { name: 'Rime Pulse', cls: 'emberwitch', branch: 1, row: 0, req: 1, type: 'active', mana: l => 9 + l, desc: l => `A ring of frost bursts outward for ${3 + 4 * l}-${6 + 6 * l} cold damage, chilling foes for ${(3 + 0.5 * l).toFixed(1)}s (half speed).` },
  winterheart: { name: "Winter's Heart", cls: 'emberwitch', branch: 1, row: 1, req: 4, pre: 'rime', type: 'passive', desc: l => `Passive: +${18 * l}% cold damage and +${(0.4 * l).toFixed(1)}s chill duration.` },
  wellspring: { name: 'Wellspring', cls: 'emberwitch', branch: 2, row: 0, req: 1, type: 'passive', desc: l => `Passive: +${30 * l}% mana regeneration and +${4 + 2 * l}% maximum mana.` },
  veilstep: { name: 'Veilstep', cls: 'emberwitch', branch: 2, row: 1, req: 3, pre: 'wellspring', type: 'active', mana: l => Math.max(8, 24 - l), desc: () => 'Step through the veil to the cursor instantly.' },
  marrowlance: { name: 'Marrow Lance', cls: 'bonebinder', branch: 0, row: 0, req: 1, type: 'active', mana: l => 7 + l * 0.5, desc: l => `Fire a lance of bone that pierces every foe in a line for ${5 + 5 * l}-${9 + 7 * l} magic damage.` },
  osseinmastery: { name: 'Ossein Mastery', cls: 'bonebinder', branch: 0, row: 1, req: 4, pre: 'marrowlance', type: 'passive', desc: l => `Passive: +${18 * l}% damage to bone spells.` },
  gravecall: { name: 'Grave Call', cls: 'bonebinder', branch: 1, row: 0, req: 1, type: 'active', mana: l => 6 + l * 0.5, desc: l => `Raise a squad of ${2 + Math.floor(l / 5)} quick small skeletons from the ground at the cursor, no corpse needed (a corpse there adds one more). They sprint at any foe they spot and strike fast but light. Up to ${Math.min(12, 3 + l)} skeletons (plus Grave Lore, at most 12). They stay with you until foes kill them; casting with a full squad heals it.` },
  gravelore: { name: 'Grave Lore', cls: 'bonebinder', branch: 1, row: 1, req: 3, pre: 'gravecall', type: 'passive', desc: l => `Passive: thralls gain +${15 * l}% life and +${2 * l} damage; +1 skeleton per 2 levels.` },
  hexrot: { name: 'Hex of Rot', cls: 'bonebinder', branch: 2, row: 0, req: 1, type: 'active', mana: () => 4, desc: l => `Curse foes in a ${(2 + 0.4 * l).toFixed(1)}-yard radius for ${6 + 2 * l}s. Cursed foes take +100% physical damage.` },
  dreadlore: { name: 'Dread Lore', cls: 'bonebinder', branch: 2, row: 1, req: 6, pre: 'hexrot', type: 'passive', desc: l => `Passive: hex radius +${10 * l}%. Hexed foes lose ${5 * l}% resistances and ${10 + 5 * l}% defense.` },
  shatter: { name: 'Ground Shatter', cls: 'warden', branch: 0, row: 2, req: 8, pre: 'tempest', type: 'active', mana: l => 12 + l, desc: l => `Drive your weapon into the earth. Every foe within ${(2.6 + 0.15 * l).toFixed(1)} yards takes ${120 + 15 * l}% weapon damage and is stunned for ${(1 + 0.15 * l).toFixed(1)}s.` },
  dreadroar: { name: 'Dread Roar', cls: 'warden', branch: 1, row: 2, req: 8, pre: 'ironskin', type: 'active', mana: () => 10, desc: l => `A roar that shakes the courage of foes within 8 yards for ${8 + l}s: they deal ${Math.min(60, 20 + 3 * l)}% less damage and lose ${25 + 3 * l}% defense.` },
  bloodrage: { name: 'Bloodrage', cls: 'warden', branch: 2, row: 2, req: 8, pre: 'unbroken', type: 'active', mana: () => 5, desc: l => `Spend 10% of your current life to enter a rage for ${16 + 4 * l}s: +${30 + 6 * l}% weapon damage, +${15 + 3 * l}% attack speed and +${3 + Math.floor(l / 2)}% life stolen.` },
  emberrain: { name: 'Ember Rain', cls: 'emberwitch', branch: 0, row: 2, req: 8, pre: 'pyrelore', type: 'active', mana: l => 16 + l, desc: l => `Call down five waves of falling embers on a 3.5-yard circle. Each wave burns foes for ${2 + 2 * l}-${4 + 3 * l} fire damage.` },
  glacial: { name: 'Glacial Shards', cls: 'emberwitch', branch: 1, row: 2, req: 8, pre: 'winterheart', type: 'active', mana: l => 11 + l * 0.6, desc: l => `Loose three piercing shards of ice for ${4 + 4 * l}-${8 + 6 * l} cold damage each, chilling for ${(2 + 0.3 * l).toFixed(1)}s.` },
  arclattice: { name: 'Arc Lattice', cls: 'emberwitch', branch: 2, row: 2, req: 8, pre: 'veilstep', type: 'active', mana: l => 12 + l * 0.5, desc: l => `Lightning leaps from foe to foe, striking up to ${4 + Math.floor(l / 2)} targets for 1-${16 + 9 * l} lightning damage.` },
  corpseburst: { name: 'Corpse Burst', cls: 'bonebinder', branch: 0, row: 2, req: 8, pre: 'osseinmastery', type: 'active', mana: l => 12 + l, desc: l => `Detonate a corpse near the cursor. Foes within ${(3 + 0.15 * l).toFixed(1)} yards take ${30 + 4 * l}-${50 + 5 * l}% of the corpse's life as half physical, half fire damage.` },
  gravegolem: { name: 'Grave Golem', cls: 'bonebinder', branch: 1, row: 2, req: 8, pre: 'gravelore', type: 'active', mana: () => 22, desc: l => `Bind grave-earth into a golem with ${90 + 35 * l} life that hits for ${6 + 3 * l}-${12 + 5 * l} and draws foes to itself. Only one golem at a time.` },
  withering: { name: 'Hex of Withering', cls: 'bonebinder', branch: 2, row: 2, req: 8, pre: 'dreadlore', type: 'active', mana: () => 7, desc: l => `Curse foes in a ${(3 + 0.3 * l).toFixed(1)}-yard radius for ${8 + l}s. Withered foes move and attack 35% slower, deal ${Math.min(50, 15 + 3 * l)}% less damage and lose ${2 + 2 * l} life per second.` },
};
// item bases. slot: weapon/shield/head/torso/gloves/boots/belt/ring/amulet; consumables: potion/scroll/key/rune/shard
const BASES = {
  notched: { name: 'Notched Blade', icon: 'sword', vis: 'sword', w: 2, h: 3, slot: 'weapon', dmg: [2, 7], lvl: 1, sock: 2, price: 50 },
  longblade: { name: 'Pilgrim Longblade', icon: 'sword', vis: 'sword', w: 2, h: 3, slot: 'weapon', dmg: [4, 12], lvl: 6, req: { str: 30, dex: 18 }, sock: 3, price: 220 },
  wardbrand: { name: 'Wardbrand', icon: 'sword', vis: 'sword', w: 2, h: 3, slot: 'weapon', dmg: [8, 19], lvl: 12, req: { str: 55, dex: 30 }, sock: 3, price: 600 },
  hatchet: { name: 'Hatchet', icon: 'axe', vis: 'axe', w: 2, h: 3, slot: 'weapon', dmg: [3, 6], lvl: 1, sock: 2, price: 45 },
  bearded: { name: 'Bearded Axe', icon: 'axe', vis: 'axe', w: 2, h: 3, slot: 'weapon', dmg: [5, 13], lvl: 5, req: { str: 32 }, sock: 3, price: 200 },
  cudgel: { name: 'Cudgel', icon: 'mace', vis: 'mace', w: 2, h: 3, slot: 'weapon', dmg: [2, 6], lvl: 1, sock: 2, price: 40 },
  flanged: { name: 'Flanged Maul', icon: 'mace', vis: 'mace', w: 2, h: 3, slot: 'weapon', dmg: [6, 12], lvl: 7, req: { str: 40 }, sock: 3, price: 300 },
  billhook: { name: 'Bill-hook', icon: 'polearm', vis: 'polearm', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [6, 17], lvl: 3, req: { str: 30 }, sock: 3, price: 180 },
  glaive: { name: 'Mourning Glaive', icon: 'polearm', vis: 'polearm', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [11, 28], lvl: 10, req: { str: 50, dex: 30 }, sock: 4, price: 650 },
  huntbow: { name: 'Ashwood Bow', icon: 'bow', vis: 'bow', w: 2, h: 4, slot: 'weapon', twoH: true, ranged: true, dmg: [2, 7], lvl: 1, req: { dex: 15 }, sock: 3, price: 60 },
  recurve: { name: 'Horn Recurve', icon: 'bow', vis: 'bow', w: 2, h: 4, slot: 'weapon', twoH: true, ranged: true, dmg: [5, 13], lvl: 7, req: { dex: 35 }, sock: 3, price: 320 },
  ashstaff: { name: 'Kindling Staff', icon: 'staff', vis: 'staff', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [2, 6], lvl: 1, sock: 2, mods: { mana: 10 }, tint: '#ff6a20', price: 60 },
  sigilstaff: { name: 'Sigil Staff', icon: 'staff', vis: 'staff', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [4, 12], lvl: 8, sock: 3, mods: { mana: 20 }, tint: '#6aa0ff', price: 340 },
  bonewand: { name: 'Knuckle Wand', icon: 'wand', vis: 'wand', w: 1, h: 2, slot: 'weapon', dmg: [1, 4], lvl: 1, sock: 1, mods: { mana: 5 }, price: 50 },
  gravewand: { name: 'Grave Wand', icon: 'wand', vis: 'wand', w: 1, h: 2, slot: 'weapon', dmg: [3, 8], lvl: 7, sock: 2, mods: { mana: 12 }, price: 280 },
  falchion: { name: 'Saltglass Falchion', icon: 'sword', vis: 'sword', w: 2, h: 3, slot: 'weapon', dmg: [12, 26], lvl: 15, req: { str: 70, dex: 45 }, sock: 3, price: 1100 },
  cleaver: { name: 'Harbour Cleaver', icon: 'axe', vis: 'axe', w: 2, h: 3, slot: 'weapon', dmg: [14, 30], lvl: 17, req: { str: 85 }, sock: 3, price: 1250 },
  halberd: { name: "Regent's Halberd", icon: 'polearm', vis: 'polearm', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [20, 46], lvl: 18, req: { str: 90, dex: 50 }, sock: 5, price: 1600 },
  wyrmbow: { name: 'Wyrmbone Bow', icon: 'bow', vis: 'bow', w: 2, h: 4, slot: 'weapon', twoH: true, ranged: true, dmg: [10, 26], lvl: 16, req: { dex: 80 }, sock: 4, price: 1300 },
  choirstaff: { name: 'Choirglass Staff', icon: 'staff', vis: 'staff', w: 2, h: 4, slot: 'weapon', twoH: true, dmg: [8, 20], lvl: 16, sock: 4, mods: { mana: 40 }, tint: '#9ad8ff', price: 1300 },
  glasswand: { name: 'Glasswire Wand', icon: 'wand', vis: 'wand', w: 1, h: 2, slot: 'weapon', dmg: [6, 14], lvl: 15, sock: 2, mods: { mana: 25 }, tint: '#bfe8ff', price: 1100 },
  leathercap: { name: 'Leather Cap', icon: 'cap', w: 2, h: 2, slot: 'head', def: [3, 5], lvl: 1, sock: 2, price: 30 },
  ironhelm: { name: 'Iron Helm', icon: 'helm', w: 2, h: 2, slot: 'head', def: [8, 12], lvl: 4, req: { str: 25 }, sock: 2, price: 120 },
  visor: { name: 'Barred Visor', icon: 'helm', w: 2, h: 2, slot: 'head', def: [15, 21], lvl: 10, req: { str: 45 }, sock: 3, price: 380 },
  jerkin: { name: 'Padded Jerkin', icon: 'jerkin', w: 2, h: 3, slot: 'torso', def: [8, 11], lvl: 1, sock: 2, price: 40 },
  ringmail: { name: 'Ringmail Hauberk', icon: 'armor', w: 2, h: 3, slot: 'torso', def: [22, 28], lvl: 5, req: { str: 27 }, sock: 3, price: 200 },
  cuirass: { name: 'Gothic Cuirass', icon: 'armor', w: 2, h: 3, slot: 'torso', def: [40, 52], lvl: 11, req: { str: 50 }, sock: 3, price: 600 },
  glasscrown: { name: 'Glass Crown', icon: 'helm', w: 2, h: 2, slot: 'head', def: [24, 32], lvl: 16, req: { str: 55 }, sock: 3, price: 900 },
  saltplate: { name: 'Saltplate', icon: 'armor', w: 2, h: 3, slot: 'torso', def: [62, 78], lvl: 17, req: { str: 85 }, sock: 4, price: 1400 },
  tower: { name: 'Seawall Tower Shield', icon: 'shield', w: 2, h: 3, slot: 'shield', def: [26, 34], block: 32, lvl: 15, req: { str: 70 }, sock: 3, price: 1000, shieldVis: 'heater' },
  buckler: { name: 'Buckler', icon: 'buckler', w: 2, h: 3, slot: 'shield', def: [4, 6], block: 20, lvl: 1, sock: 1, price: 35, shieldVis: 'buckler' },
  kite: { name: 'Kite Shield', icon: 'shield', w: 2, h: 3, slot: 'shield', def: [12, 16], block: 25, lvl: 6, req: { str: 30 }, sock: 2, price: 180, shieldVis: 'heater' },
  tower: { name: 'Tower Shield', icon: 'shield', w: 2, h: 3, slot: 'shield', def: [22, 30], block: 32, lvl: 12, req: { str: 60 }, sock: 3, price: 500, shieldVis: 'tower' },
  hidegloves: { name: 'Hide Gloves', icon: 'gloves', w: 2, h: 2, slot: 'gloves', def: [2, 3], lvl: 1, price: 25 },
  chaingloves: { name: 'Chain Gauntlets', icon: 'gloves', w: 2, h: 2, slot: 'gloves', def: [6, 9], lvl: 7, req: { str: 25 }, price: 140 },
  wraps: { name: 'Wrapped Boots', icon: 'boots', w: 2, h: 2, slot: 'boots', def: [2, 3], lvl: 1, price: 25 },
  greaves: { name: 'War Greaves', icon: 'boots', w: 2, h: 2, slot: 'boots', def: [6, 9], lvl: 7, req: { str: 25 }, price: 140 },
  sash: { name: 'Sash', icon: 'belt', w: 2, h: 2, slot: 'belt', def: [2, 2], lvl: 1, price: 25 },
  studded: { name: 'Studded Belt', icon: 'belt', w: 2, h: 2, slot: 'belt', def: [5, 6], lvl: 6, price: 120 },
  ring: { name: 'Ring', icon: 'ring', w: 1, h: 1, slot: 'ring', lvl: 1, jewel: true, price: 150 },
  amulet: { name: 'Amulet', icon: 'amulet', w: 1, h: 1, slot: 'amulet', lvl: 1, jewel: true, price: 200 },
  hpot1: { name: 'Lesser Healing Draught', icon: 'potion', liquid: '#c01818', w: 1, h: 1, slot: 'potion', heal: 50, lvl: 1, price: 25, belt: 'hp' },
  hpot2: { name: 'Healing Draught', icon: 'potion', liquid: '#ff2a2a', w: 1, h: 1, slot: 'potion', heal: 100, lvl: 5, price: 60, belt: 'hp' },
  mpot1: { name: 'Lesser Mana Draught', icon: 'potion', liquid: '#2040d0', w: 1, h: 1, slot: 'potion', mana: 35, lvl: 1, price: 25, belt: 'mp' },
  mpot2: { name: 'Mana Draught', icon: 'potion', liquid: '#3a6aff', w: 1, h: 1, slot: 'potion', mana: 80, lvl: 5, price: 60, belt: 'mp' },
  rpot: { name: 'Rejuvenation Tonic', icon: 'potion', liquid: '#9a30c0', w: 1, h: 1, slot: 'potion', rejuv: 0.35, lvl: 3, price: 150, belt: 'rj' },
  scroll: { name: 'Rift Scroll', icon: 'scroll', w: 1, h: 1, slot: 'scroll', lvl: 1, price: 50 },
  key: { name: 'Iron Key', icon: 'key', w: 1, h: 1, slot: 'key', lvl: 1, price: 20 },
  rune: { name: 'Rune', icon: 'rune', w: 1, h: 1, slot: 'rune', lvl: 1, price: 100 },
  shard: { name: 'Shard', icon: 'shard', w: 1, h: 1, slot: 'shard', lvl: 1, price: 80 },
};
const ARMOR_SLOTS = ['head', 'torso', 'shield', 'gloves', 'boots', 'belt'];
function baseTokens(b) { const B = BASES[b]; const t = [B.slot]; if (B.slot === 'weapon') t.push('W', B.vis); else if (ARMOR_SLOTS.includes(B.slot)) t.push('A'); else if (B.jewel) t.push('J'); return t; }
const PREFIXES = [
  { n: 'Savage', g: ['W'], l: 1, m: { ed: [20, 40] } }, { n: 'Barbed', g: ['W'], l: 8, m: { ed: [41, 70] } }, { n: 'Keen', g: ['W'], l: 1, m: { arPct: [15, 40] } },
  { n: 'Smoldering', g: ['W', 'J'], l: 2, m: { fireMin: [1, 3], fireMax: [4, 9] } }, { n: 'Frostbitten', g: ['W'], l: 3, m: { coldMin: [1, 3], coldMax: [3, 7] } },
  { n: 'Charged', g: ['W', 'J'], l: 4, m: { lightMin: [1, 1], lightMax: [8, 16] } }, { n: 'Blighted', g: ['W'], l: 3, m: { poisDmg: [10, 24] } },
  { n: 'Warded', g: ['A'], l: 1, m: { defPct: [15, 35] } }, { n: 'Bulwark', g: ['A'], l: 9, m: { defPct: [36, 60] } }, { n: 'Sturdy', g: ['A'], l: 1, m: { def: [5, 15] } },
  { n: 'Glinting', g: ['A', 'J', 'staff', 'wand'], l: 1, m: { mana: [5, 15] } }, { n: 'Lustrous', g: ['A', 'J', 'staff'], l: 8, m: { mana: [16, 30] } },
  { n: 'Kilnforged', g: ['A', 'J'], l: 2, m: { resFire: [10, 25] } }, { n: 'Hoarfrost', g: ['A', 'J'], l: 2, m: { resCold: [10, 25] } },
  { n: 'Grounded', g: ['A', 'J'], l: 2, m: { resLight: [10, 25] } }, { n: 'Venomproof', g: ['A', 'J'], l: 2, m: { resPois: [10, 25] } },
  { n: 'Opaline', g: ['A', 'J'], l: 6, m: { resAll: [5, 12] } }, { n: 'Exalted', g: ['J', 'staff', 'wand'], l: 9, m: { allSkills: [1, 1] } },
];
const SUFFIXES = [
  { n: 'of Thirst', g: ['W', 'J'], l: 2, m: { leech: [3, 6] } }, { n: 'of Siphoning', g: ['W', 'J'], l: 3, m: { manaLeech: [2, 5] } },
  { n: 'of Vigor', g: ['A', 'J'], l: 1, m: { life: [5, 15] } }, { n: 'of the Oak', g: ['A', 'J'], l: 7, m: { life: [16, 35] } },
  { n: 'of Swiftness', g: ['boots'], l: 1, m: { frw: [10, 20] } }, { n: 'of Quickening', g: ['W', 'gloves'], l: 2, m: { ias: [10, 20] } },
  { n: 'of Insight', g: ['A', 'J', 'staff', 'wand'], l: 1, m: { ene: [2, 6] } }, { n: 'of Might', g: ['A', 'J', 'W'], l: 1, m: { str: [2, 6] } },
  { n: 'of Grace', g: ['A', 'J', 'W'], l: 1, m: { dex: [2, 6] } }, { n: 'of Endurance', g: ['A', 'J'], l: 1, m: { vit: [2, 6] } },
  { n: 'of Precision', g: ['W', 'J', 'gloves'], l: 1, m: { ar: [20, 60] } }, { n: 'of Regrowth', g: ['A', 'J'], l: 3, m: { regen: [1, 4] } },
  { n: 'of Thorns', g: ['A'], l: 3, m: { thorns: [2, 8] } }, { n: 'of the Magpie', g: ['A', 'J'], l: 1, m: { gf: [20, 60] } },
  { n: 'of Providence', g: ['A', 'J'], l: 4, m: { mf: [10, 25] } }, { n: 'of Ruin', g: ['W'], l: 5, m: { dmgMax: [3, 8] } },
  { n: 'of Incantation', g: ['J', 'staff', 'wand'], l: 3, m: { fcr: [10, 20] } }, { n: 'of the Rampart', g: ['shield'], l: 2, m: { block: [5, 10] } },
];
const RARE_A = ['Grim', 'Dusk', 'Bone', 'Wraith', 'Blight', 'Hollow', 'Ashen', 'Raven', 'Gloom', 'Pyre', 'Sorrow', 'Mire', 'Thorn', 'Carrion', 'Vesper', 'Cinder', 'Dirge', 'Rust', 'Grave', 'Pale'];
const RARE_B = { weapon: ['Bite', 'Song', 'Fang', 'Edge', 'Reaver', 'Scourge', 'Wake', 'Tongue'], head: ['Visage', 'Crest', 'Brow', 'Cowl', 'Halo'], torso: ['Shroud', 'Mantle', 'Hide', 'Carapace', 'Coat'], shield: ['Ward', 'Bulwark', 'Aegis', 'Wall'], gloves: ['Grasp', 'Clutch', 'Knuckle', 'Fist'], boots: ['Stride', 'Tread', 'March', 'Trail'], belt: ['Coil', 'Lash', 'Cord', 'Girdle'], ring: ['Loop', 'Band', 'Circle', 'Whorl'], amulet: ['Charm', 'Locket', 'Eye', 'Heart'] };
const UNIQUES = [
  { id: 'coil', name: 'Coil of the Drowned Saint', base: 'ring', lvl: 6, mods: { allSkills: 1, mana: 20, manaPct: 25, resLight: 15 }, lore: 'Dredged from the silt of a drowned chapel. It still hums with vespers no one sings.' },
  { id: 'lanterneye', name: 'Lantern-Eye Visor', base: 'leathercap', lvl: 3, mods: { allSkills: 1, life: 20, mana: 15, mf: 35, defPct: 60 }, lore: 'Its wearer watched the Sunken Crown fall and refused to look away.' },
  { id: 'thornwake', name: 'Thornwake', base: 'longblade', lvl: 7, mods: { ed: 90, leech: 6, thorns: 8, poisDmg: 30, ar: 40 }, lore: 'Every wound it opens takes root.' },
  { id: 'grin', name: "Marrowmother's Grin", base: 'amulet', lvl: 5, mods: { allSkills: 1, mana: 15, resCold: 20, regen: 3 }, lore: 'She smiled at every grave she dug. The amulet still does.' },
  { id: 'pilgrim', name: "Pilgrim's Last Step", base: 'wraps', lvl: 2, mods: { frw: 30, stam: 25, resFire: 15, dex: 5 }, lore: 'Worn through at the heel, and still walking.' },
  { id: 'kilnheart', name: 'The Kiln-Heart', base: 'ashstaff', lvl: 4, mods: { allSkills: 1, fireDmgPct: 40, mana: 30, fcr: 20 }, lore: 'Carved from the last log of the first Cinderwatch fire.' },
  { id: 'aegis', name: 'Gravewatch Aegis', base: 'kite', lvl: 8, mods: { defPct: 120, resAll: 20, block: 10, thorns: 6 }, lore: 'The sexton held the ossuary door with this alone for a night and a day.' },
  { id: 'mantle', name: "The Hollow King's Mantle", base: 'ringmail', lvl: 9, mods: { defPct: 100, str: 10, life: 30, resPois: 30 }, lore: 'A crown sank; its king floated, and wore this.' },
  { id: 'wolfsong', name: 'Wolfsong Bill', base: 'billhook', lvl: 6, mods: { ed: 120, ias: 20, leech: 5, vit: 8 }, lore: 'Shepherds of the march hung it over their doors to keep the night out.' },
  { id: 'embertongue', name: 'Ember-Tongue', base: 'huntbow', lvl: 4, mods: { ed: 80, fireMin: 4, fireMax: 12, dex: 8, ar: 60 }, lore: 'Its string was spun from a witch-pyre\'s smoke.' },
  { id: 'knuckles', name: 'Knucklebones of Imrel', base: 'bonewand', lvl: 3, mods: { allSkills: 2, mana: 20, fcr: 10 }, lore: 'The saint\'s own hand, still pointing at the guilty.' },
  { id: 'ashsmith', name: 'Hands of the Ashen Smith', base: 'hidegloves', lvl: 4, mods: { str: 8, ias: 15, resFire: 30, defPct: 80 }, lore: 'He forged through the blight and never once set down his hammer.' },
  { id: 'brinecrown', name: 'The Brine Crown', base: 'glasscrown', lvl: 16, mods: { allSkills: 2, life: 40, resAll: 20, mf: 40 }, lore: 'It surfaced in a fishing net, still dripping, still warm.' },
  { id: 'tidebreaker', name: 'Tidebreaker', base: 'cleaver', lvl: 17, mods: { ed: 180, ias: 30, leech: 7, str: 15, coldMin: 8, coldMax: 18 }, lore: 'The harbour-wall builders kept it to cut through the sea itself.' },
  { id: 'prismeye', name: 'Prism-Eye', base: 'choirstaff', lvl: 17, mods: { allSkills: 2, fcr: 30, fireDmgPct: 40, coldDmgPct: 40, mana: 50 }, lore: 'Light goes in white and comes out as every colour of ruin.' },
  { id: 'stillwater', name: 'Stillwater Censer', base: 'amulet', lvl: 7, mods: { allSkills: 1, coldDmgPct: 30, mana: 25, resCold: 25 }, lore: 'The abbess swung it over the drowned pews. The water never rippled.' },
  { id: 'reedcutter', name: 'Reedcutter', base: 'bearded', lvl: 6, mods: { ed: 110, ias: 25, leech: 4, str: 6 }, lore: 'A fen-warden\'s axe. It cut paths, and then it cut throats.' },
  { id: 'sextonshovel', name: "The Sexton's Spade", base: 'flanged', lvl: 8, mods: { ed: 140, life: 30, defPct: 40, thorns: 10 }, lore: 'It buried a thousand. It will bury more.' },
  { id: 'brineweave', name: 'Brineweave Robe', base: 'ringmail', lvl: 6, mods: { fcr: 20, mana: 30, resAll: 15, frw: 10 }, lore: 'Woven from nets that came up full of bones.' },
  { id: 'ossuaryhymnal', name: 'Hymnal of the Ossuary', base: 'gravewand', lvl: 8, mods: { allSkills: 2, boneDmgPct: 30, mana: 25, fcr: 15 }, lore: 'Every page is a vertebra. Every verse is a name.' },
  { id: 'mirestride', name: 'Mirestride Treads', base: 'greaves', lvl: 7, mods: { frw: 25, defPct: 70, resPois: 35, vit: 6 }, lore: 'They sink, but never stick.' },
];
const RUNES = {
  ashe: { name: 'Ashe', lvl: 1, W: { fireMin: 2, fireMax: 6 }, A: { resFire: 15 } },
  vyrn: { name: 'Vyrn', lvl: 2, W: { ar: 50 }, A: { life: 15 } },
  quel: { name: 'Quel', lvl: 4, W: { ed: 15 }, A: { defPct: 15 } },
  morr: { name: 'Morr', lvl: 6, W: { leech: 3 }, A: { mana: 15 } },
  skarn: { name: 'Skarn', lvl: 8, W: { coldMin: 2, coldMax: 6 }, A: { resCold: 15 } },
  velk: { name: 'Velk', lvl: 12, W: { ias: 15 }, A: { resAll: 8 } },
  drath: { name: 'Drath', lvl: 16, W: { ed: 30, ar: 80 }, A: { life: 30 } },
};
const SHARDS = {
  ember: { name: 'Embershard', color: '#ff5a20', W: { fireMin: 2, fireMax: 5 }, A: { resFire: 12 } },
  rime: { name: 'Rimeshard', color: '#6ac8ff', W: { coldMin: 1, coldMax: 4 }, A: { resCold: 12 } },
  storm: { name: 'Stormshard', color: '#ffe040', W: { lightMin: 1, lightMax: 9 }, A: { resLight: 12 } },
  blight: { name: 'Blightshard', color: '#5ad040', W: { poisDmg: 15 }, A: { resPois: 12 } },
  heart: { name: 'Heartshard', color: '#d01838', W: { leech: 2 }, A: { life: 12 } },
};
const RUNEWORDS = [
  { id: 'shadowstride', name: 'Shadowstride', runes: ['quel', 'morr'], slots: ['torso'], mods: { frw: 25, fcr: 25, dex: 6, defPct: 30, resAll: 5 } },
  { id: 'kindledoath', name: 'Kindled Oath', runes: ['ashe', 'vyrn'], slots: ['weapon'], mods: { fireMin: 5, fireMax: 15, ed: 60, ar: 80 } },
  { id: 'ashenhalo', name: 'Ashen Halo', runes: ['vyrn', 'ashe'], slots: ['head'], mods: { life: 30, resFire: 30, regen: 4 } },
  { id: 'mourningbell', name: 'Mourning Bell', runes: ['skarn', 'quel', 'morr'], slots: ['head', 'shield'], mods: { allSkills: 1, resAll: 15, mana: 20 } },
  { id: 'wintersvow', name: "Winter's Vow", runes: ['skarn', 'skarn', 'vyrn'], slots: ['weapon'], mods: { coldMin: 6, coldMax: 16, ed: 80, ias: 20, life: 20 } },
  { id: 'ashenlitany', name: 'Ashen Litany', runes: ['morr', 'vyrn', 'quel'], slots: ['weapon'], mods: { ed: 110, leech: 6, life: 25, ias: 15, ar: 60 } },
  { id: 'gravesong', name: 'Gravesong', runes: ['skarn', 'morr'], slots: ['shield', 'head'], mods: { allSkills: 1, boneDmgPct: 30, coldDmgPct: 20, mana: 30, resCold: 20 } },
  { id: 'regentsedict', name: "Regent's Edict", runes: ['drath', 'velk', 'morr'], slots: ['weapon'], mods: { ed: 170, ias: 30, leech: 8, allSkills: 1, ar: 120 } },
  { id: 'saltward', name: 'Saltward', runes: ['velk', 'quel', 'drath'], slots: ['torso', 'shield'], mods: { resAll: 30, defPct: 110, life: 45, block: 10 } },
  { id: 'mirelantern', name: 'Mire Lantern', runes: ['ashe', 'quel', 'vyrn'], slots: ['torso'], mods: { defPct: 60, resAll: 12, mf: 30, life: 20, frw: 10 } },
];
const MOD_TEXT = {
  ed: v => `+${v}% enhanced damage`, arPct: v => `+${v}% attack rating`, ar: v => `+${v} to attack rating`, fireMin: null, fireMax: null, coldMin: null, coldMax: null, lightMin: null, lightMax: null,
  poisDmg: v => `+${v} poison damage over 3 seconds`, defPct: v => `+${v}% enhanced defense`, def: v => `+${v} defense`, mana: v => `+${v} to mana`, manaPct: v => `+${v}% maximum mana`, life: v => `+${v} to life`,
  resFire: v => `Fire resist +${v}%`, resCold: v => `Cold resist +${v}%`, resLight: v => `Lightning resist +${v}%`, resPois: v => `Poison resist +${v}%`, resAll: v => `All resistances +${v}`,
  allSkills: v => `+${v} to all skills`, leech: v => `${v}% life stolen per hit`, manaLeech: v => `${v}% mana stolen per hit`, frw: v => `+${v}% faster run/walk`, ias: v => `+${v}% increased attack speed`,
  ene: v => `+${v} to energy`, str: v => `+${v} to strength`, dex: v => `+${v} to dexterity`, vit: v => `+${v} to vitality`, regen: v => `Replenish ${v} life per second`, thorns: v => `Attacker takes ${v} damage`,
  gf: v => `${v}% extra gold from foes`, lifePct: v => `+${v}% maximum life`, mf: v => `${v}% better chance of finding magic items`, dmgMax: v => `+${v} to maximum damage`, fcr: v => `+${v}% faster cast rate`, block: v => `+${v}% chance to block`,
  stam: v => `+${v} maximum stamina`, fireDmgPct: v => `+${v}% to fire skill damage`, coldDmgPct: v => `+${v}% to cold skill damage`, boneDmgPct: v => `+${v}% to bone skill damage`,
};
function modLines(m) {
  const out = [];
  if (m.fireMin || m.fireMax) out.push(`Adds ${m.fireMin || 0}-${m.fireMax || 0} fire damage`);
  if (m.coldMin || m.coldMax) out.push(`Adds ${m.coldMin || 0}-${m.coldMax || 0} cold damage`);
  if (m.lightMin || m.lightMax) out.push(`Adds ${m.lightMin || 0}-${m.lightMax || 0} lightning damage`);
  const order = ['allSkills', 'fcr', 'ias', 'frw', 'ed', 'dmgMax', 'ar', 'arPct', 'poisDmg', 'leech', 'manaLeech', 'defPct', 'def', 'block', 'str', 'dex', 'vit', 'ene', 'life', 'mana', 'manaPct', 'stam', 'resAll', 'resFire', 'resCold', 'resLight', 'resPois', 'fireDmgPct', 'coldDmgPct', 'boneDmgPct', 'regen', 'thorns', 'gf', 'mf'];
  for (const k of order) if (m[k]) out.push(MOD_TEXT[k](m[k]));
  for (const k in m) if ((k.startsWith('fx_') || k === 'tideDmgPct') && m[k] && MOD_TEXT[k]) out.push(MOD_TEXT[k](m[k]));
  return out;
}
const MONSTERS = {
  ashling: { name: 'Ashling', type: 'Demon', model: 'ashling', life: 9, dmg: [1, 4], ar: 25, def: 6, spd: 3.6, xp: 9, range: 1.35, cd: 1.0, style: 'slash', res: { fire: 20 }, ai: 'melee', rad: 0.35 },
  hexer: { name: 'Ashling Hexer', type: 'Demon', model: 'hexer', life: 11, dmg: [2, 5], ar: 20, def: 4, spd: 3.0, xp: 20, range: 9, cd: 2.4, ai: 'caster', proj: 'firebolt', revive: true, res: { fire: 50 }, rad: 0.35 },
  mirelurch: { name: 'Mirelurch', type: 'Undead', model: 'mirelurch', life: 22, dmg: [3, 8], ar: 30, def: 4, spd: 1.7, xp: 16, range: 1.5, cd: 1.6, style: 'claw', res: { pois: 50 }, ai: 'melee', rad: 0.5 },
  spinehog: { name: 'Spinehog', type: 'Beast', model: 'spinehog', life: 8, dmg: [1, 3], ar: 30, def: 8, spd: 4.2, xp: 10, range: 7, cd: 1.8, ai: 'skirm', proj: 'spine', rad: 0.45 },
  gravebound: { name: 'Gravebound', type: 'Undead', model: 'gravebound', life: 18, dmg: [3, 7], ar: 45, def: 15, spd: 2.9, xp: 22, range: 1.45, cd: 1.2, style: 'slash', res: { cold: 30, pois: 60 }, ai: 'melee', rad: 0.38 },
  wraith: { name: 'Lantern Wraith', type: 'Spirit', model: 'wraith', life: 15, dmg: [2, 6], cold: [2, 5], ar: 50, def: 10, spd: 3.4, xp: 28, range: 1.5, cd: 1.4, style: 'claw', res: { cold: 60, phys: 30 }, ai: 'melee', rad: 0.4 },
  matriarch: { name: 'Vharra, the Thorn Matriarch', type: 'Demon Queen', model: 'matriarch', life: 300, dmg: [10, 22], ar: 140, def: 40, spd: 2.6, xp: 1600, range: 3.0, cd: 1.5, style: 'claw', res: { pois: 75, fire: 25, cold: 25, light: 25 }, ai: 'boss', rad: 1.1, boss: true },
  bloat: { name: 'Bile Bloat', type: 'Undead', model: 'bloat', life: 20, dmg: [2, 6], ar: 28, def: 3, spd: 1.6, xp: 22, range: 1.4, cd: 1.7, style: 'claw', res: { pois: 75 }, ai: 'melee', rad: 0.55, burst: true },
  saltwight: { name: 'Salt Wight', type: 'Undead', model: 'saltwight', life: 22, dmg: [4, 9], ar: 60, def: 22, spd: 3.0, xp: 34, range: 1.8, cd: 1.2, style: 'thrust', res: { cold: 30, light: 30, pois: 60 }, ai: 'melee', rad: 0.4 },
  glassling: { name: 'Glassling', type: 'Construct', model: 'glassling', life: 13, dmg: [3, 7], ar: 40, def: 12, spd: 3.2, xp: 30, range: 9, cd: 2.2, ai: 'caster', proj: 'shard', res: { cold: 50, light: 50 }, rad: 0.36 },
  scuttler: { name: 'Salt Scuttler', type: 'Beast', model: 'scuttler', life: 15, dmg: [3, 6], ar: 50, def: 14, spd: 4.6, xp: 24, range: 1.3, cd: 0.9, style: 'claw', res: { fire: 25 }, ai: 'melee', rad: 0.45 },
  regent: { name: 'Ozrael, the Glass Regent', type: 'Construct King', model: 'regent', life: 420, dmg: [18, 34], ar: 260, def: 80, spd: 2.8, xp: 5200, range: 3.0, cd: 1.4, style: 'slash', res: { cold: 60, light: 60, fire: 25, pois: 50 }, ai: 'boss', rad: 1.1, boss: true },
  stalker: { name: 'Fen Stalker', type: 'Beast', model: 'stalker', life: 13, dmg: [2, 6], ar: 40, def: 9, spd: 5.0, xp: 15, range: 1.3, cd: 0.95, style: 'claw', res: { cold: 20 }, ai: 'melee', rad: 0.48 },
};
const CHAMP_MODS = {
  brutish: { name: 'Brutish', desc: 'deals double damage' }, stoneflesh: { name: 'Stoneflesh', desc: 'hard as granite' }, cinderbrand: { name: 'Cinderbrand', desc: 'burns, and bursts in death' },
  stormwrought: { name: 'Stormwrought', desc: 'sheds sparks when struck' }, swift: { name: 'Swift', desc: 'moves and strikes faster' }, rimebound: { name: 'Rimebound', desc: 'its touch chills' },
};
const UNIQUE_NAMES_A = ['Gorrath', 'Skeev', 'Morvain', 'Ulthe', 'Brisk', 'Carrow', 'Hask', 'Venn', 'Ysolde', 'Drabb'];
const UNIQUE_NAMES_B = ['the Gnawer', 'Pyre-Tongue', 'Bonesack', 'the Unwept', 'Mirekin', 'Rotsinger', 'the Pale', 'Skullwright'];
const QUESTS = [
  { id: 'embers', name: 'Embers in the Fens', giver: 'Elder Corvin', desc: ['Elder Corvin says a hexer named Skarrow the Kindler is stoking the ashlings into a warband in the Gloamfens.', 'Skarrow is slain. Return to Elder Corvin in Cinderwatch.', 'You ended Skarrow. The fens are a little quieter.'], reward: 'A ring from the Warden armoury and 300 gold' },
  { id: 'choir', name: 'The Bone Choir', giver: 'Elder Corvin', desc: ['Find the Ossuary of Saint Imrel beyond the Gloamfens and descend to its second depth.', 'You reached the second depth. Tell Elder Corvin what you heard there.', 'The choir of the dead sings below. You have heard it and lived.'], reward: 'One skill point' },
  { id: 'matriarch', name: 'The Thorn Matriarch', giver: 'Elder Corvin', desc: ['Beneath the Ossuary lies the Thorned Sanctum, where Vharra feeds the bramble-blight. Slay her.', 'Vharra has fallen. Bring word to Cinderwatch.', 'The Thorn Matriarch is dead. The blight withers, for now.'], reward: 'Two skill points and the gratitude of the march' },
  { id: 'salthag', act: 2, name: 'The Salt-Hag', giver: 'Harbour-Reeve Odo', desc: ['Odo says a crone called Sorrel the Salt-Hag is crusting the caravan road with brine-curses. Find her in the Salt Barrens.', 'Sorrel is dead. Return to Harbour-Reeve Odo in Saltreach.', 'The salt road is open again.'], reward: 'A rare amulet and 800 gold' },
  { id: 'regent', act: 2, name: 'The Glass Regent', giver: 'Harbour-Reeve Odo', desc: ['Below the Vaults of the Glass Choir, Ozrael the Glass Regent sits on the Prism Throne and sings the sea dead. Shatter him.', 'The Regent is shattered. Bring word to Saltreach.', 'The Prism Throne is empty. The sea is quiet.'], reward: 'Two skill points and five attribute points' },
  { id: 'vespers', name: 'The Drowned Vespers', giver: 'Elder Corvin', desc: ['A chapel that sank with the Sunken Crown has surfaced in the Gloamfens. Its bells ring at dusk, and Abbess Morwen still leads the vespers. Silence her.', 'Abbess Morwen is silent at last. Tell Elder Corvin.', 'The drowned chapel is quiet. Its bells no longer ring beneath the mire.'], reward: 'Five attribute points' },
];
const ZONES = {
  town: { name: 'Cinderwatch', sub: 'Last fire of the Ember Wardens', mood: 'town', safe: true, size: 44 },
  wild: { name: 'The Gloamfens', sub: 'Mire, ruin and ash', mood: 'wild', size: 96, mlvl: [1, 3] },
  oss1: { name: 'Ossuary of Saint Imrel', sub: 'First depth', mood: 'dungeon', size: 72, mlvl: [4, 5] },
  oss2: { name: 'Ossuary of Saint Imrel', sub: 'Second depth', mood: 'dungeon', size: 72, mlvl: [6, 7] },
  chapel: { name: 'The Drowned Chapel', sub: 'Where the vespers sank', mood: 'dungeon', size: 64, mlvl: [5, 6] },
  sanctum: { name: 'The Thorned Sanctum', sub: 'Where the blight takes root', mood: 'boss', size: 46, mlvl: [8, 9] },
};
const WAYPOINTS = ['town', 'wild', 'oss2', 'saltreach', 'barrens', 'glass2', 'stillhold', 'weald', 'cloister2'];
Object.assign(ZONES, {
  saltreach: { name: 'Saltreach', sub: 'A harbour of white stone on a dead sea', mood: 'town', safe: true, size: 44, act: 2 },
  barrens: { name: 'The Salt Barrens', sub: 'Glittering ruin under a white sun', mood: 'wild', size: 96, mlvl: [10, 12], act: 2 },
  glass1: { name: 'Vaults of the Glass Choir', sub: 'Upper vault', mood: 'dungeon', size: 72, mlvl: [13, 14], act: 2 },
  glass2: { name: 'Vaults of the Glass Choir', sub: 'Lower vault', mood: 'dungeon', size: 72, mlvl: [15, 16], act: 2 },
  throne: { name: 'The Prism Throne', sub: 'Seat of the Glass Regent', mood: 'boss', size: 46, mlvl: [17, 18], act: 2 },
});
function homeOf(id) { const a = ZONES[id] && ZONES[id].act; return a === 2 ? 'saltreach' : a === 3 ? 'stillhold' : a === 4 ? 'emberfall' : 'town'; }
const GEM_GRADES = ['Dim', 'Clear', 'Bright', 'Radiant']; const GEM_MULT = [1, 1.8, 2.8, 4];
function shardMods(key, grade, kind) { const src = SHARDS[key][kind], o = {}; for (const k in src) o[k] = Math.round(src[k] * GEM_MULT[(grade || 1) - 1]); return o; }
const RUNE_ORDER = ['ashe', 'vyrn', 'quel', 'morr', 'skarn', 'velk', 'drath'];
const MERCS = {
  archer: { name: 'Ember Archer', cost: 400, desc: 'Fights from range with fire-tipped arrows.' },
  guard: { name: 'Ashguard Spearman', cost: 450, desc: 'Holds the line with a long spear and a heavy hide.' },
};
// ---- endgame ----
const DIFFS = [
  { name: 'Kindled', lvl: 0, life: 1, dmg: 1, res: 0, xp: 1, col: '#e6dcc6', desc: 'The march as you first knew it.' },
  { name: 'Smouldering', lvl: 10, life: 1.6, dmg: 1.35, res: 25, xp: 1.5, col: '#ff9a4a', desc: 'Foes are ten levels stronger. Your resistances suffer -25.' },
  { name: 'Blackfire', lvl: 20, life: 2.4, dmg: 1.8, res: 50, xp: 2.2, col: '#d2423a', desc: 'Foes are twenty levels stronger. Your resistances suffer -50.' },
];
const RIFT_MODS = {
  volatile: { name: 'Volatile', desc: 'foes burst into flame when slain' }, hardened: { name: 'Hardened', desc: 'foes have +50% life' },
  frenzied: { name: 'Frenzied', desc: 'foes move and strike faster' }, swarming: { name: 'Swarming', desc: 'larger packs' },
  gilded: { name: 'Gilded', desc: '+100% gold and +80% magic find' }, rimed: { name: 'Rimed', desc: 'foes\' blows chill' },
};
const SETS = {
  vigil: { name: 'Vigil of the Ember Wardens', pieces: [
      { name: "Ember-Captain's Visor", base: 'visor', lvl: 10, mods: { life: 25, str: 8, resFire: 20 } },
      { name: 'Hearthwall Cuirass', base: 'cuirass', lvl: 11, mods: { defPct: 80, vit: 10, regen: 3 } },
      { name: 'Last Gate of Cinderwatch', base: 'kite', lvl: 9, mods: { block: 10, resAll: 10, thorns: 8 } }],
    bonus: { 2: { life: 40, ias: 15 }, 3: { allSkills: 1, leech: 5, resAll: 15 } } },
  choir: { name: 'Regalia of the Drowned Choir', pieces: [
      { name: "Choirmaster's Pendant", base: 'amulet', lvl: 8, mods: { mana: 25, fcr: 10 } },
      { name: 'Ring of the Sunken Pew', base: 'ring', lvl: 8, mods: { mana: 15, resCold: 20 } },
      { name: 'The Drowned Crozier', base: 'sigilstaff', lvl: 9, mods: { fireDmgPct: 20, coldDmgPct: 20, boneDmgPct: 20, mana: 30 } }],
    bonus: { 2: { fcr: 20, manaPct: 15 }, 3: { allSkills: 1, fireDmgPct: 25, coldDmgPct: 25, boneDmgPct: 25, mf: 30 } } },
  mire: { name: "Mirewalker's Garb", pieces: [
      { name: 'Reed-Woven Treads', base: 'greaves', lvl: 7, mods: { frw: 20, resPois: 25 } },
      { name: 'Bogwrack Grips', base: 'hidegloves', lvl: 7, mods: { ias: 10, dex: 8 } },
      { name: 'Silt-Stained Jerkin', base: 'ringmail', lvl: 7, mods: { defPct: 60, life: 20 } }],
    bonus: { 2: { frw: 15, resAll: 10 }, 3: { allSkills: 1, life: 30, gf: 60, mf: 40 } } },
};
ZONES.rift = { name: 'Hollow Rift', sub: 'Tier 1', mood: 'dungeon', size: 64, mlvl: [10, 11] };
