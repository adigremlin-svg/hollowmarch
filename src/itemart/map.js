// glyph (game-icons.net name) and material for every gear base, set piece and unique
const MAT = {
  steel: ['#f4f6f8', '#a9b0b9', '#4c525a'], dark: ['#c4c8d0', '#5a5f68', '#1a1c22'], gold: ['#fff2c0', '#d8a840', '#6a4810'],
  bone: ['#fffaf0', '#d8cca8', '#7a6a48'], wood: ['#e8b888', '#8a5a34', '#3a2210'], leather: ['#dca878', '#7a4a2a', '#2e1a0e'],
  glass: ['#ffffff', '#9ad8ff', '#2a5a80'], cloth: ['#e0c8ff', '#6a4a9a', '#24143a'], fire: ['#fff0a0', '#ff7a20', '#701808'],
  tide: ['#e0ffff', '#4ad0e0', '#0a4058'], blood: ['#ffc8b8', '#c02a2a', '#400808'], salt: ['#ffffff', '#e0dccc', '#8a8670'],
  moss: ['#e8ffb8', '#6aa040', '#1a3010'], ash: ['#e8e0d8', '#8a8078', '#2a2420'], frost: ['#ffffff', '#bfe6ff', '#4a7aa0'],
};
const BASE = {
  notched: ['broad-dagger', 'steel'], longblade: ['broadsword', 'steel'], wardbrand: ['rune-sword', 'steel'], falchion: ['sparkling-sabre', 'salt'], ashenblade: ['two-handed-sword', 'dark'],
  hatchet: ['wood-axe', 'steel'], bearded: ['sharp-axe', 'steel'], cleaver: ['meat-cleaver', 'steel'], ruinaxe: ['battle-axe', 'dark'],
  cudgel: ['wood-club', 'wood'], flanged: ['flanged-mace', 'steel'], warmaul: ['warhammer', 'dark'],
  billhook: ['spear-hook', 'steel'], glaive: ['glaive', 'steel'], halberd: ['sharp-halberd', 'gold'], harpoon: ['stone-spear', 'wood'], tidespear: ['trident', 'tide'], kingsglaive: ['barbed-spear', 'gold'],
  huntbow: ['pocket-bow', 'wood'], recurve: ['bow-string', 'wood'], wyrmbow: ['bow-arrow', 'bone'], stormbow: ['lightning-bow', 'steel'],
  ashstaff: ['wizard-staff', 'wood'], sigilstaff: ['crescent-staff', 'wood'], choirstaff: ['orb-wand', 'glass'], starstaff: ['fairy-wand', 'gold'],
  bonewand: ['bone-mace', 'bone'], gravewand: ['lunar-wand', 'dark'], glasswand: ['crystal-wand', 'glass'], lichwand: ['skull-staff', 'bone'],
  leathercap: ['hood', 'leather'], ironhelm: ['light-helm', 'steel'], visor: ['visored-helm', 'steel'], glasscrown: ['jewel-crown', 'glass'], hollowhelm: ['black-knight-helm', 'dark'],
  jerkin: ['leather-vest', 'leather'], ringmail: ['chain-mail', 'steel'], cuirass: ['breastplate', 'steel'], saltplate: ['scale-mail', 'salt'], kingsplate: ['chest-armor', 'gold'],
  tower: ['bordered-shield', 'steel'], buckler: ['round-shield', 'wood'], kite: ['templar-shield', 'steel'], aegis: ['winged-shield', 'dark'],
  hidegloves: ['gloves', 'leather'], chaingloves: ['mailed-fist', 'steel'], wargauntlets: ['gauntlet', 'dark'],
  wraps: ['leather-boot', 'leather'], greaves: ['greaves', 'steel'], marchboots: ['metal-boot', 'steel'],
  sash: ['belt', 'cloth'], studded: ['black-belt', 'leather'], platebelt: ['belt-armor', 'steel'],
  ring: ['ring', 'gold'], amulet: ['gem-pendant', 'gold'],
};
const SETP = {
  'vigil:0': ['spartan-helmet', 'fire'], 'vigil:1': ['heart-armor', 'fire'], 'vigil:2': ['fire-shield', 'fire'],
  'choir:0': ['pearl-necklace', 'tide'], 'choir:1': ['swirl-ring', 'tide'], 'choir:2': ['bird-scepter', 'tide'],
  'mire:0': ['fur-boot', 'moss'], 'mire:1': ['winter-gloves', 'moss'], 'mire:2': ['ninja-armor', 'moss'],
  'oathbinder:0': ['crested-helmet', 'gold'], 'oathbinder:1': ['layered-armor', 'gold'], 'oathbinder:2': ['armor-punch', 'gold'],
  'kilnmother:0': ['gem-necklace', 'fire'], 'kilnmother:1': ['crown', 'fire'], 'kilnmother:2': ['black-belt', 'fire'],
  'ossuarywarden:0': ['sacrificial-dagger', 'bone'], 'ossuarywarden:1': ['spiked-armor', 'bone'], 'ossuarywarden:2': ['steeltoe-boots', 'bone'],
  'deepwater:0': ['harpoon-trident', 'tide'], 'deepwater:1': ['abdominal-armor', 'tide'], 'deepwater:2': ['oyster-pearl', 'tide'],
};
const UNIQ = {
  coil: ['frozen-ring', 'frost'], lanterneye: ['warlock-hood', 'fire'], thornwake: ['piercing-sword', 'moss'], grin: ['jawbone', 'bone'], pilgrim: ['wingfoot', 'leather'],
  kilnheart: ['flaming-trident', 'fire'], aegis: ['skull-shield', 'bone'], mantle: ['cape', 'cloth'], wolfsong: ['spear-feather', 'ash'], embertongue: ['crossbow', 'fire'],
  knuckles: ['broken-bone', 'bone'], ashsmith: ['thor-fist', 'ash'], brinecrown: ['queen-crown', 'tide'], tidebreaker: ['magic-axe', 'tide'], prismeye: ['winged-scepter', 'glass'],
  stillwater: ['old-lantern', 'gold'], reedcutter: ['scythe', 'moss'], sextonshovel: ['trench-spade', 'ash'], brineweave: ['robe', 'tide'], ossuaryhymnal: ['bone-knife', 'bone'],
  mirestride: ['walking-boot', 'moss'], leviathanrib: ['barbed-spear', 'bone'], stonewake: ['cape-armor', 'ash'], greycrook: ['crook-flail', 'ash'], crownunwept: ['sharp-crown', 'glass'],
  eg_kiln: ['rod-of-asclepius', 'fire'], eg_oath: ['war-axe', 'blood'], eg_marrow: ['bird-scepter', 'bone'], eg_tide: ['magic-trident', 'tide'], eg_wyrm: ['bow-arrow', 'fire'],
  eg_carapace: ['shoulder-armor', 'dark'], eg_watch: ['overlord-helm', 'tide'], eg_pilgrim: ['winged-leg', 'gold'], eg_kilnhands: ['fire-punch', 'fire'], eg_girdle: ['belt', 'fire'],
  firstcrown: ['imperial-crown', 'fire'], sovereignedge: ['shining-sword', 'fire'], slagheart: ['spiked-shield', 'fire'], emberwake: ['boot-stomp', 'fire'], bellowsong: ['wizard-staff', 'fire'],
  eg_eclipse: ['globe-ring', 'dark'], eg_veil: ['emerald-necklace', 'moss'], eg_bastion: ['crenulated-shield', 'ash'],
};
module.exports = { MAT, BASE, SETP, UNIQ };
