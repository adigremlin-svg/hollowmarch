// ===================== v60: class legendaries, class sets, fairer drops =====================
// 24 new legendary items, six for each class, wearable only by that class, plus a second set per class for the late
// game. Class sets were already themed but anyone could wear them; now they are class-bound too. The tooltip says
// which class an item is for (red when it is not yours). Drops favour your own class and avoid repeating legendaries
// you have already found, so the same one rarely drops twice.
const CLASS_UNIQUES = [
  // ---- Warden ----
  { cls: 'warden', id: 'cu_hearthsworn', name: 'Hearthsworn Blade', base: 'notched', lvl: 3, mods: { ed: 70, life: 15, str: 5, leech: 3 }, lore: 'Every Warden swears on a blade like this. Few keep the oath as long as it does.' },
  { cls: 'warden', id: 'cu_bellbreaker', name: 'Bellbreaker', base: 'flanged', lvl: 9, mods: { ed: 130, ias: 15, str: 10, thorns: 12, life: 25 }, lore: 'Rung against the ossuary bell until the dead stopped answering.' },
  { cls: 'warden', id: 'cu_oathplate', name: 'Plate of the Unbowed', base: 'cuirass', lvl: 13, mods: { defPct: 130, life: 45, vit: 12, resAll: 12, block: 6 }, lore: 'Dented a hundred times, never once pierced.' },
  { cls: 'warden', id: 'cu_emberfist', name: 'Ember-Fist Gauntlets', base: 'chaingloves', lvl: 15, mods: { ias: 25, str: 12, leech: 5, fireMin: 4, fireMax: 10 }, lore: 'Forged in the last brazier of the old order.' },
  { cls: 'warden', id: 'cu_wallwarden', name: 'The Wall That Walks', base: 'tower', lvl: 21, mods: { defPct: 160, block: 15, resAll: 22, life: 60, thorns: 20 }, lore: 'When the Wardens fell back, this did not.' },
  { cls: 'warden', id: 'cu_ruinoath', name: 'Ruin-Oath', base: 'ruinaxe', lvl: 29, mods: { ed: 240, ias: 25, leech: 8, str: 20, life: 70, allSkills: 1 }, lore: 'A vow made at the end of everything: no one passes.' },
  // ---- Emberwitch ----
  { cls: 'emberwitch', id: 'cu_tinderbrand', name: 'Tinderbrand', base: 'ashstaff', lvl: 3, mods: { allSkills: 1, fireDmgPct: 30, mana: 25, fcr: 10 }, lore: 'An apprentice\'s staff, still smoking from its first spell.' },
  { cls: 'emberwitch', id: 'cu_frostveil', name: 'Frostveil Circlet', base: 'ironhelm', lvl: 8, mods: { allSkills: 1, coldDmgPct: 35, mana: 30, resCold: 25, defPct: 50 }, lore: 'Breath freezes beneath it, and so do second thoughts.' },
  { cls: 'emberwitch', id: 'cu_ashrobe', name: 'Robe of Falling Ash', base: 'ringmail', lvl: 12, mods: { fcr: 25, fireDmgPct: 30, mana: 45, resFire: 30, life: 25 }, lore: 'It sheds cinders where it walks and never burns.' },
  { cls: 'emberwitch', id: 'cu_sparkweave', name: 'Sparkweave Gloves', base: 'hidegloves', lvl: 14, mods: { fcr: 20, mana: 35, coldDmgPct: 20, fireDmgPct: 20, manaLeech: 3 }, lore: 'Snap your fingers. Something will catch.' },
  { cls: 'emberwitch', id: 'cu_choirflame', name: 'Choirflame Scepter', base: 'choirstaff', lvl: 20, mods: { allSkills: 2, fireDmgPct: 55, fcr: 30, mana: 80, lifePct: 10 }, lore: 'It sings the hymn the choir drowned before finishing.' },
  { cls: 'emberwitch', id: 'cu_starfire', name: 'Heart of Starfire', base: 'starstaff', lvl: 30, mods: { allSkills: 3, fireDmgPct: 70, coldDmgPct: 40, fcr: 35, mana: 120, resAll: 15 }, lore: 'A fallen star, banked like coals, waiting for a word.' },
  // ---- Bonebinder ----
  { cls: 'bonebinder', id: 'cu_ribcrook', name: 'Ribcrook', base: 'bonewand', lvl: 3, mods: { allSkills: 1, boneDmgPct: 30, mana: 20, regen: 2 }, lore: 'A rib bent into a question no one wants answered.' },
  { cls: 'bonebinder', id: 'cu_shroud', name: 'Gravedigger\'s Shroud', base: 'jerkin', lvl: 7, mods: { defPct: 90, life: 30, resPois: 30, boneDmgPct: 20, mana: 20 }, lore: 'Still smells of the earth it was buried in.' },
  { cls: 'bonebinder', id: 'cu_marrowcap', name: 'Marrow Crown', base: 'ironhelm', lvl: 11, mods: { allSkills: 1, boneDmgPct: 35, life: 30, mana: 30, resCold: 20 }, lore: 'Each tine is a finger. Each finger points at you.' },
  { cls: 'bonebinder', id: 'cu_ossuarysash', name: 'Sash of a Thousand Names', base: 'studded', lvl: 15, mods: { life: 50, mana: 40, fcr: 15, resAll: 12, boneDmgPct: 25 }, lore: 'Every bead is a knucklebone, every knucklebone a name.' },
  { cls: 'bonebinder', id: 'cu_lichhand', name: 'The Lich\'s Left Hand', base: 'glasswand', lvl: 19, mods: { allSkills: 2, boneDmgPct: 50, fcr: 25, mana: 60, manaLeech: 4 }, lore: 'The right hand is still looking for it.' },
  { cls: 'bonebinder', id: 'cu_deathknell', name: 'Deathknell', base: 'lichwand', lvl: 28, mods: { allSkills: 3, boneDmgPct: 70, coldDmgPct: 30, fcr: 30, mana: 100, life: 50 }, lore: 'Rung once, every grave in the march turns over.' },
  // ---- Tidecaller ----
  { cls: 'tidecaller', id: 'cu_driftwood', name: 'Driftwood Harpoon', base: 'tidespear', lvl: 4, mods: { ed: 70, tideDmgPct: 25, coldMin: 2, coldMax: 6, mana: 20 }, lore: 'Washed ashore with a whale and no whaler.' },
  { cls: 'tidecaller', id: 'cu_kelpwrap', name: 'Kelpwrap Treads', base: 'wraps', lvl: 6, mods: { frw: 30, tideDmgPct: 20, resCold: 25, life: 20 }, lore: 'They never dry, and never slip.' },
  { cls: 'tidecaller', id: 'cu_pearlshell', name: 'Pearlshell Guard', base: 'kite', lvl: 10, mods: { defPct: 110, block: 12, resAll: 15, tideDmgPct: 20, mana: 25 }, lore: 'A giant clam\'s last gift to the one who freed it.' },
  { cls: 'tidecaller', id: 'cu_undertow', name: 'Undertow Band', base: 'ring', lvl: 13, mods: { allSkills: 1, tideDmgPct: 30, mana: 30, manaLeech: 3, resCold: 20 }, lore: 'Put it on and feel the pull.' },
  { cls: 'tidecaller', id: 'cu_brinecoat', name: 'Brinecoat of the Deep', base: 'saltplate', lvl: 19, mods: { defPct: 140, life: 60, tideDmgPct: 35, resAll: 20, regen: 5 }, lore: 'Scales from something that should never have surfaced.' },
  { cls: 'tidecaller', id: 'cu_maelstrom', name: 'Eye of the Maelstrom', base: 'tidespear', lvl: 27, mods: { ed: 220, allSkills: 2, tideDmgPct: 60, coldMin: 12, coldMax: 28, life: 60, ias: 20 }, lore: 'The sea is calm only at its centre. So is this spear.' },
];
CLASS_UNIQUES.forEach((u, i) => { if (BASES[u.base]) { if (!u.power && typeof LP_KEYS !== 'undefined') u.power = LP_KEYS[(i * 5 + 2) % LP_KEYS.length]; UNIQUES.push(u); } });
Object.assign(SETS, {
  emberguard: { cls: 'warden', name: 'Embers of the Last Guard', pieces: [
      { name: 'Last Guard\'s Helm', base: 'hollowhelm', lvl: 25, mods: { life: 50, str: 15, resAll: 15 } },
      { name: 'Last Guard\'s Plate', base: 'kingsplate', lvl: 27, mods: { defPct: 150, vit: 18, regen: 6 } },
      { name: 'Last Guard\'s Fists', base: 'wargauntlets', lvl: 24, mods: { ias: 25, leech: 6, str: 10 } }],
    bonus: { 2: { life: 80, ed: 60 }, 3: { allSkills: 2, leech: 6, resAll: 25, lifePct: 15 } } },
  cinderqueen: { cls: 'emberwitch', name: 'Raiment of the Cinder Queen', pieces: [
      { name: 'Cinder Queen\'s Diadem', base: 'hollowhelm', lvl: 25, mods: { mana: 60, fireDmgPct: 30 } },
      { name: 'Cinder Queen\'s Train', base: 'kingsplate', lvl: 27, mods: { fcr: 25, coldDmgPct: 30, life: 50 } },
      { name: 'Cinder Queen\'s Slippers', base: 'marchboots', lvl: 24, mods: { frw: 30, mana: 40, resFire: 30 } }],
    bonus: { 2: { fcr: 20, manaPct: 20 }, 3: { allSkills: 2, fireDmgPct: 50, coldDmgPct: 50, mf: 40 } } },
  pallbearer: { cls: 'bonebinder', name: 'The Pallbearer\'s Burden', pieces: [
      { name: 'Pallbearer\'s Hood', base: 'hollowhelm', lvl: 25, mods: { boneDmgPct: 30, mana: 50 } },
      { name: 'Pallbearer\'s Shroud', base: 'kingsplate', lvl: 27, mods: { defPct: 120, life: 60, resPois: 40 } },
      { name: 'Pallbearer\'s Girdle', base: 'platebelt', lvl: 24, mods: { life: 40, fcr: 15, mana: 30 } }],
    bonus: { 2: { boneDmgPct: 40, resAll: 15 }, 3: { allSkills: 2, boneDmgPct: 60, manaLeech: 4, lifePct: 12 } } },
  abyssal: { cls: 'tidecaller', name: 'Vestments of the Abyss', pieces: [
      { name: 'Abyssal Crown', base: 'hollowhelm', lvl: 25, mods: { tideDmgPct: 30, life: 40 } },
      { name: 'Abyssal Scale', base: 'kingsplate', lvl: 27, mods: { defPct: 140, resCold: 40, regen: 5 } },
      { name: 'Abyssal Tide-Boots', base: 'marchboots', lvl: 24, mods: { frw: 30, tideDmgPct: 20, mana: 40 } }],
    bonus: { 2: { tideDmgPct: 40, resAll: 15 }, 3: { allSkills: 2, tideDmgPct: 60, life: 80, ias: 20 } } },
});
for (const k of Object.keys(SETS)) if (SETS[k].pieces.some(P => !BASES[P.base])) delete SETS[k];
// which class an item belongs to (null: anyone)
function itemClass(it) {
  if (!it) return null; if (it.cls) return it.cls;
  if (it.uniq) { const u = UNIQUES.find(x => x.id === it.uniq); if (u && u.cls) return u.cls; }
  if (it.set && SETS[it.set] && SETS[it.set].cls) return SETS[it.set].cls; return null;
}
const clsName = c => (CLASSES[c] && CLASSES[c].name) || c;
meetsReq = wrap(meetsReq, function (orig, it, p = G.player) { if (!orig(it, p)) return false; const c = itemClass(it); return !c || !p || !p.cls || p.cls === c; });
meetsReqRaw = wrap(meetsReqRaw, function (orig, it, p) { if (!orig(it, p)) return false; const c = itemClass(it); return !c || !p || !p.cls || p.cls === c; });
itemTipHTML = wrap(itemTipHTML, function (orig, it, ctx) {
  let h = orig(it, ctx); const c = itemClass(it); if (!c) return h; const p = G.player, bad = p && p.cls && p.cls !== c;
  const line = `<div class="${bad ? 'r' : ''}" style="${bad ? '' : 'color:#e8c860;'}font-weight:bold">${clsName(c)} only</div>`;
  // right under the base type line
  const i = h.indexOf('</div>', h.indexOf('</div>') + 6); return i > 0 ? h.slice(0, i + 6) + line + h.slice(i + 6) : h + line;
});
// a clear message when trying to wear another class's item
UI.tryEquipClassMsg = true;
{ const t0 = toast; toast = function (msg, ...a) { try { if (msg === 'You do not meet the requirements for that.' && UI._lastEquipCls) { msg = `Only a${/^[AEIOU]/.test(clsName(UI._lastEquipCls)) ? 'n' : ''} ${clsName(UI._lastEquipCls)} can wear that.`; } } catch (e) { } UI._lastEquipCls = null; return t0.call(this, msg, ...a); }; }
meetsReq = wrap(meetsReq, function (orig, it, p = G.player) { const r = orig(it, p); try { const c = itemClass(it); UI._lastEquipCls = !r && c && p && p.cls !== c ? c : null; } catch (e) { } return r; });

// ---- fairer legendary drops: your class first, fewer repeats ----
function uniqueWeight(u, p) {
  let w = 1; if (u.cls) w = p && u.cls === p.cls ? 3 : 0.35;
  const seen = (p && p.uSeen && p.uSeen[u.id]) || 0; w *= seen ? Math.max(0.06, 0.3 / seen) : 1.6; // unseen ones are favoured
  if (p && p.uLast && p.uLast.includes(u.id)) w *= 0.05; return w;
}
function pickUnique(list) {
  const p = G.player; if (!list.length) return null; let s = 0; const ws = list.map(u => { const w = uniqueWeight(u, p); s += w; return w; }); let t = Math.random() * s, u = list[list.length - 1];
  for (let i = 0; i < list.length; i++) { t -= ws[i]; if (t <= 0) { u = list[i]; break; } }
  if (p) { p.uSeen = p.uSeen || {}; p.uSeen[u.id] = (p.uSeen[u.id] || 0) + 1; p.uLast = [...(p.uLast || []), u.id].slice(-6); } return u;
}
function pickSetPiece(opts) { // opts: [setKey, pieceIndex]
  const p = G.player; let s = 0; const ws = opts.map(([k]) => { const c = SETS[k] && SETS[k].cls, w = c ? (p && p.cls === c ? 3 : 0.35) : 1; s += w; return w; }); let t = Math.random() * s;
  for (let i = 0; i < opts.length; i++) { t -= ws[i]; if (t <= 0) return opts[i]; } return opts[opts.length - 1];
}
// ---- monsters: a firmer floor on Kindled after the early boost fades ----
if (typeof EARLY !== 'undefined') { EARLY.life = 0.35; EARLY.dmg = 0.25; EARLY.floorLife = 0.15; EARLY.floorDmg = 0.1; }
Object.assign(RO_EXACT, { 'Warden only': 'Doar pentru Warden', 'Emberwitch only': 'Doar pentru Emberwitch', 'Bonebinder only': 'Doar pentru Bonebinder', 'Tidecaller only': 'Doar pentru Tidecaller',
  'Only a Warden can wear that.': 'Doar un Warden poate purta asta.', 'Only an Emberwitch can wear that.': 'Doar o Emberwitch poate purta asta.', 'Only a Bonebinder can wear that.': 'Doar un Bonebinder poate purta asta.', 'Only a Tidecaller can wear that.': 'Doar un Tidecaller poate purta asta.' });
window.__CLSI = { itemClass, pickUnique, CLASS_UNIQUES, UNIQUES, meetsReq: (...a) => meetsReq(...a), tip: (...a) => itemTipHTML(...a), makeSetItem: (...a) => makeSetItem(...a) };
