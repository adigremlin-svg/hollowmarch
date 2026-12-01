
// ===================== ITEMS, AFFIXES, SOCKETS, STATS =====================
const RARITY_COL = { normal: '#e8e0d0', socketed: '#a8a49c', magic: '#7b8cff', rare: '#f0dc57', unique: '#c9a463', rune: '#ff9a2e', rw: '#c9a463', set: '#4ee04e' };
function newItem(base, extra = {}) {
  const B = BASES[base]; const it = { id: uid(), base, rarity: 'normal', ilvl: B.lvl, sockets: 0, socketed: [], mods: {}, reqLvl: B.lvl, ...extra };
  if (B.dmg) it.dmg = [...B.dmg];
  if (B.def) it.def = irnd(B.def[0], B.def[1]);
  if (B.dmg || B.def) { it.maxDur = B.slot === 'weapon' ? 40 : 30; it.dur = it.maxDur; }
  if (B.slot === 'rune' || B.slot === 'shard') it.rarity = 'rune';
  return it;
}
function rollRange(m) { const o = {}; for (const k in m) { const [a, b] = m[k]; o[k] = irnd(a, b); } if (o.fireMin > o.fireMax) o.fireMax = o.fireMin; if (o.coldMin > o.coldMax) o.coldMax = o.coldMin; return o; }
function addMods(t, m) { for (const k in m) t[k] = (t[k] || 0) + m[k]; return t; }
function affixPool(list, base, ilvl) { const tk = baseTokens(base); return list.filter(a => a.l <= ilvl && a.g.some(g => tk.includes(g))); }
function makeMagic(it) {
  const pre = affixPool(PREFIXES, it.base, it.ilvl), suf = affixPool(SUFFIXES, it.base, it.ilvl);
  let p = null, s = null; const r = Math.random();
  if (r < 0.4 && pre.length) p = pick(pre); else if (r < 0.75 && suf.length) s = pick(suf); else { if (pre.length) p = pick(pre); if (suf.length) s = pick(suf); }
  if (!p && !s && suf.length) s = pick(suf);
  it.rarity = 'magic'; it.prefix = p ? p.n : null; it.suffix = s ? s.n : null; it.mods = {};
  if (p) addMods(it.mods, rollRange(p.m)); if (s) addMods(it.mods, rollRange(s.m)); it.reqLvl = Math.max(BASES[it.base].lvl, (p ? p.l : 0), (s ? s.l : 0)); it.sockets = 0;
}
function makeRare(it) {
  const pre = affixPool(PREFIXES, it.base, it.ilvl), suf = affixPool(SUFFIXES, it.base, it.ilvl), n = irnd(3, 5); it.mods = {};
  const used = new Set(); let maxl = BASES[it.base].lvl;
  for (let i = 0; i < n; i++) { const pool = (i % 2 ? suf : pre).filter(a => !used.has(a.n)); const a = pool.length ? pick(pool) : null; if (!a) continue; used.add(a.n); addMods(it.mods, rollRange(a.m)); maxl = Math.max(maxl, a.l); }
  const B = BASES[it.base]; it.rarity = 'rare'; it.name = pick(RARE_A) + ' ' + pick(RARE_B[B.slot] || RARE_B.weapon); it.reqLvl = Math.max(maxl, Math.floor(it.ilvl * 0.6)); it.sockets = 0;
}
function makeSetItem(sid, i, ilvl) { const S = SETS[sid], P = S.pieces[i]; const it = newItem(P.base, { ilvl }); it.rarity = 'set'; it.set = sid; it.piece = i; it.name = P.name; it.mods = { ...P.mods }; it.reqLvl = P.lvl; it.sockets = 0; return it; }
function randomSetItem(ilvl) { const all = []; for (const k in SETS) SETS[k].pieces.forEach((P, i) => { if (P.lvl <= ilvl + 3) all.push([k, i]); }); if (!all.length) return null; const [k, i] = pickSetPiece(all); return makeSetItem(k, i, ilvl); }
function makeUnique(it, u) { it.rarity = 'unique'; it.uniq = u.id; it.mods = { ...u.mods }; it.reqLvl = u.lvl; it.sockets = 0; it.name = u.name; }
function makeRune(key) { const it = newItem('rune'); it.rune = key; it.ilvl = RUNES[key].lvl; return it; }
function makeShard(key, grade = 1) { const it = newItem('shard'); it.shard = key; it.grade = grade; return it; }
// ---- the Ashen Crucible: transmutation recipes ----
const RECIPES = [
  { name: '3 gems of one kind and grade → 1 gem of the next grade' },
  { name: '3 runes of one kind → the next rune (Ashe → Vyrn → Quel → Morr → Skarn → Velk → Drath)' },
  { name: '1 magic item + any gem → reroll its magic properties' },
  { name: '1 rare item + any 3 gems → reroll its rare properties' },
  { name: '1 plain socketable item + any 2 runes → the most sockets that item can hold' },
  { name: '3 healing + 3 mana draughts → 2 Rejuvenation Tonics' },
];
function transmute(grid) {
  const its = grid.items.map(e => e.it); const gems = its.filter(i => i.shard), runes = its.filter(i => i.rune), pots = its.filter(i => BASES[i.base].slot === 'potion'), gear = its.filter(i => !i.shard && !i.rune && BASES[i.base].slot !== 'potion');
  const done = out => { for (const i of its) grid.remove(i); for (const o of out) grid.autoAdd(o); return out; };
  { const xr = extraTransmute(its, done); if (xr) return xr; }
  if (its.length === 3 && gems.length === 3 && gems.every(g => g.shard === gems[0].shard && (g.grade || 1) === (gems[0].grade || 1)) && (gems[0].grade || 1) < 4) return done([makeShard(gems[0].shard, (gems[0].grade || 1) + 1)]);
  if (its.length === 3 && runes.length === 3 && runes.every(r => r.rune === runes[0].rune)) { const i = RUNE_ORDER.indexOf(runes[0].rune); if (i >= 0 && i < RUNE_ORDER.length - 1) return done([makeRune(RUNE_ORDER[i + 1])]); }
  if (gear.length === 1 && gems.length === 1 && its.length === 2 && gear[0].rarity === 'magic') { const g = gear[0]; makeMagic(g); return done([g]); }
  if (gear.length === 1 && gems.length === 3 && its.length === 4 && gear[0].rarity === 'rare') { const g = gear[0]; makeRare(g); return done([g]); }
  if (gear.length === 1 && runes.length === 2 && its.length === 3 && gear[0].rarity === 'normal' && !gear[0].socketed.length && BASES[gear[0].base].sock) { const g = gear[0]; g.sockets = BASES[g.base].sock; return done([g]); }
  if (its.length === 6 && pots.length === 6 && pots.filter(p => BASES[p.base].heal).length === 3 && pots.filter(p => BASES[p.base].mana).length === 3) return done([newItem('rpot'), newItem('rpot')]);
  return null;
}
const GEAR_KEYS = Object.keys(BASES).filter(k => BASES[k].dmg || BASES[k].def || BASES[k].jewel);
function genGear(ilvl, mf = 0, force) {
  const pool = GEAR_KEYS.filter(k => BASES[k].lvl <= ilvl + 1); const base = pick(pool); const it = newItem(base, { ilvl });
  const B = BASES[base]; const m = 1 + mf / 100;
  let r = force || null;
  if (!r) { const x = Math.random(); if (x < 0.012 * m) r = 'unique'; else if (x < 0.07 * m) r = 'rare'; else if (x < 0.34 * m || B.jewel) r = 'magic'; else r = 'normal'; }
  if (B.jewel && r === 'normal') r = 'magic';
  if (r === 'set' || (r === 'unique' && !force && chance(0.4))) { const si = randomSetItem(ilvl); if (si) return si; r = 'unique'; }
  if (r === 'unique') { const us = UNIQUES.filter(u => u.lvl <= ilvl + 2 && !u.noDrop); if (us.length) { const u = pickUnique(us); const ui = newItem(u.base, { ilvl }); makeUnique(ui, u); return ui; } r = 'rare'; }
  if (r === 'rare') makeRare(it); else if (r === 'magic') makeMagic(it);
  else if (B.sock && chance(0.35)) it.sockets = irnd(1, Math.min(B.sock, ilvl < 4 ? 2 : B.sock));
  return it;
}
function itemName(it) {
  const B = BASES[it.base]; if (B.named && it.name) return it.name;
  if (it.rune) return RUNES[it.rune].name + ' Rune'; if (it.shard) return GEM_GRADES[(it.grade || 1) - 1] + ' ' + SHARDS[it.shard].name;
  if (it.rw) return RUNEWORDS.find(r => r.id === it.rw).name;
  if (it.rarity === 'unique' || it.rarity === 'rare' || it.rarity === 'set') return it.name;
  if (it.rarity === 'magic') return [it.prefix, B.name, it.suffix].filter(Boolean).join(' ');
  return B.name;
}
function itemColor(it) { if (it.rw) return RARITY_COL.rw; if (it.rarity === 'normal' && it.sockets > 0) return RARITY_COL.socketed; return RARITY_COL[it.rarity] || '#fff'; }
function itemCss(it) { return it.rw ? 'unique' : it.rarity; }
function socketMods(it) {
  const B = BASES[it.base], kind = B.slot === 'weapon' ? 'W' : 'A', m = {};
  for (const s of it.socketed) { if (RUNES[s]) { addMods(m, RUNES[s][kind]); continue; } const [, k, gr] = s.split(':'); if (SHARDS[k]) addMods(m, shardMods(k, +gr || 1, kind)); }
  return m;
}
function itemMods(it) { const m = {}; const B = BASES[it.base]; if (B.mods) addMods(m, B.mods); addMods(m, it.mods); addMods(m, socketMods(it)); if (it.rw) addMods(m, RUNEWORDS.find(r => r.id === it.rw).mods); return m; }
function itemDef(it) { if (!it.def) return 0; const m = itemMods(it); return Math.floor(it.def * (1 + (m.defPct || 0) / 100)) + (m.def || 0); }
function itemDmg(it) { if (!it.dmg) return null; const m = itemMods(it); const k = 1 + (m.ed || 0) / 100; return [Math.max(1, Math.floor(it.dmg[0] * k)), Math.max(1, Math.floor(it.dmg[1] * k) + (m.dmgMax || 0))]; }
function itemValue(it) { const B = BASES[it.base]; let v = B.price || 10; v *= { normal: 1, magic: 3, rare: 6, unique: 12, set: 10, rune: 1 }[it.rarity] || 1; v += it.sockets * 30; if (it.rw) v *= 4; if (it.rune) v = 80 * (Object.keys(RUNES).indexOf(it.rune) + 1); if (it.shard) v = 40 * Math.pow(3, (it.grade || 1) - 1); return Math.round(v); }
function itemReqs(it) { const B = BASES[it.base]; return { lvl: it.reqLvl || 1, str: B.req?.str || 0, dex: B.req?.dex || 0 }; }
function meetsReq(it, p = G.player) { if (!p) return true; const r = itemReqs(it), S = p.S || {}; return p.level >= r.lvl && (S.str ?? p.attr.str) >= r.str && (S.dex ?? p.attr.dex) >= r.dex; }
function canSocketInto(target, gem) { if (!target || !gem) return false; return (gem.rune || gem.shard) && target.sockets > target.socketed.length && !target.rw; }
function insertSocket(target, gem) {
  target.socketed.push(gem.rune || ('shard:' + gem.shard + ':' + (gem.grade || 1)));
  const B = BASES[target.base];
  if (target.rarity === 'normal' && target.socketed.length === target.sockets) {
    const runes = target.socketed; const rw = RUNEWORDS.find(r => r.runes.length === runes.length && r.runes.every((x, i) => x === runes[i]) && r.slots.includes(B.slot));
    if (rw) { target.rw = rw.id; toast(`The runes awaken: ${rw.name}!`, '#c9a463'); AudioSys.play('rune'); FX.burst(G.player.x, 1.2, G.player.z, 0xffc060, 40, 4); }
  }
}

// ---- grids ----
const INV_W = 12, INV_H = 6, STASH_W = 12, STASH_H = 10; // v42: bigger pack and stash
class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.items = []; }
  at(x, y) { return this.items.find(e => x >= e.x && x < e.x + BASES[e.it.base].w && y >= e.y && y < e.y + BASES[e.it.base].h); }
  overlaps(it, x, y) { const B = BASES[it.base], set = new Set(); for (const e of this.items) { const b = BASES[e.it.base]; if (x < e.x + b.w && x + B.w > e.x && y < e.y + b.h && y + B.h > e.y) set.add(e); } return [...set]; }
  fits(it, x, y) { const B = BASES[it.base]; return x >= 0 && y >= 0 && x + B.w <= this.w && y + B.h <= this.h; }
  canPlace(it, x, y) { if (!this.fits(it, x, y)) return { ok: false }; const o = this.overlaps(it, x, y); if (o.length === 0) return { ok: true }; if (o.length === 1) return { ok: true, swap: o[0] }; return { ok: false }; }
  add(it, x, y) { this.items.push({ it, x, y }); }
  remove(it) { this.items = this.items.filter(e => e.it !== it); }
  findSpot(it) { const B = BASES[it.base]; for (let x = 0; x <= this.w - B.w; x++) for (let y = 0; y <= this.h - B.h; y++) if (this.overlaps(it, x, y).length === 0) return [x, y]; return null; }
  autoAdd(it) { const s = this.findSpot(it); if (!s) return false; this.add(it, s[0], s[1]); return true; }
  toJSON() { return this.items.map(e => ({ it: e.it, x: e.x, y: e.y })); }
}

// ---- player stat calculation ----
const EQ_SLOTS = ['head', 'amulet', 'rh', 'lh', 'torso', 'ringL', 'ringR', 'belt', 'gloves', 'boots'];
function skillLvl(p, id) { const b = p.skills[id] || 0; return b ? b + (p.S ? p.S.allSkills : 0) : 0; }
function hitChance(ar, dr, alvl, dlvl) { const c = 100 * (ar / (ar + Math.max(1, dr))) * (2 * alvl / (alvl + dlvl)); return clamp(c, 5, 95); }
function recalc(p) {
  const C = CLASSES[p.cls], m = {};
  for (const s of EQ_SLOTS) { const it = p.equip[s]; if (it && meetsReqRaw(it, p)) addMods(m, itemMods(it)); }
  const now = G.time;
  const setN = {}; for (const s of EQ_SLOTS) { const it = p.equip[s]; if (it && it.set && meetsReqRaw(it, p)) setN[it.set] = (setN[it.set] || 0) + 1; }
  for (const k in setN) for (const n in SETS[k].bonus) if (setN[k] >= +n) addMods(m, SETS[k].bonus[n]); p.setN = setN; extraMods(p, m);
  if (p.buffs.warhymn && p.buffs.warhymn.until > now) { m.lifePct = (m.lifePct || 0) + p.buffs.warhymn.pct; m.manaPct = (m.manaPct || 0) + p.buffs.warhymn.pct; }
  if (p.buffs.skillshrine && p.buffs.skillshrine.until > now) m.allSkills = (m.allSkills || 0) + 2;
  const sb = k => p.buffs[k] && p.buffs[k].until > now; const ad = (k, v) => { m[k] = (m[k] || 0) + v; };
  if (sb('frenzyshrine')) { ad('ias', 25); ad('fcr', 25); } if (sb('fortuneshrine')) { ad('mf', 100); ad('gf', 100); } if (sb('protectshrine')) { ad('defPct', 100); ad('resAll', 20); } if (sb('fleetshrine')) ad('frw', 30);
  const S = { allSkills: m.allSkills || 0 }; p.S = S;
  const L = id => skillLvl(p, id);
  S.str = p.attr.str + (m.str || 0); S.dex = p.attr.dex + (m.dex || 0); S.vit = p.attr.vit + (m.vit || 0); S.ene = p.attr.ene + (m.ene || 0);
  let lifePct = (m.lifePct || 0) + (L('unbroken') ? 5 + 3 * L('unbroken') : 0), manaPct = (m.manaPct || 0) + (L('wellspring') ? 4 + 2 * L('wellspring') : 0);
  S.maxLife = Math.floor((C.life + (p.level - 1) * C.lifeLvl + (S.vit - C.base.vit) * C.lifeVit + (m.life || 0)) * (1 + lifePct / 100));
  S.maxMana = Math.floor((C.mana + (p.level - 1) * C.manaLvl + (S.ene - C.base.ene) * C.manaEne + (m.mana || 0)) * (1 + manaPct / 100));
  S.maxStam = Math.floor(C.stam + (S.vit - C.base.vit) * C.stamVit + (m.stam || 0));
  let def = Math.floor(S.dex / 4); for (const s of EQ_SLOTS) { const it = p.equip[s]; if (it && it.def && meetsReqRaw(it, p)) def += itemDef(it); }
  S.def = Math.floor(def * (1 + (L('ironskin') ? 20 + 12 * L('ironskin') : 0) / 100));
  const arPct = (m.arPct || 0) + (L('blademastery') ? 10 + 8 * L('blademastery') : 0);
  S.ar = Math.floor((S.dex * 5 - 35 + (m.ar || 0) + p.level * 4) * (1 + arPct / 100)); S.ar = Math.max(10, S.ar);
  const w = p.equip.rh && meetsReqRaw(p.equip.rh, p) ? p.equip.rh : null; S.weapon = w; S.ranged = !!(w && BASES[w.base].ranged);
  const wd = w ? itemDmg(w) : [1, 3];
  const br = p.buffs.bloodrage && p.buffs.bloodrage.until > now ? p.buffs.bloodrage : null; S.rage = !!br;
  const statBonus = (S.ranged ? S.dex : S.str) / 100 + (L('blademastery') ? (20 + 10 * L('blademastery')) / 100 : 0) + (br ? br.dmg / 100 : 0);
  S.dmg = [Math.max(1, Math.floor(wd[0] * (1 + statBonus))), Math.max(2, Math.floor(wd[1] * (1 + statBonus)))];
  S.fire = [m.fireMin || 0, m.fireMax || 0]; S.cold = [m.coldMin || 0, m.coldMax || 0]; S.light = [m.lightMin || 0, m.lightMax || 0]; S.pois = m.poisDmg || 0;
  const resB = (m.resAll || 0) + (L('ironskin') ? 2 * L('ironskin') : 0);
  S.resRaw = { fire: (m.resFire || 0) + resB, cold: (m.resCold || 0) + resB, light: (m.resLight || 0) + resB, pois: (m.resPois || 0) + resB };
  const dpen = (DIFFS[p.difficulty || 0] || DIFFS[0]).res; S.res = {}; for (const k in S.resRaw) S.res[k] = Math.min(75, S.resRaw[k] - dpen);
  const sh = p.equip.lh && BASES[p.equip.lh.base].slot === 'shield' && meetsReqRaw(p.equip.lh, p) ? p.equip.lh : null;
  S.block = sh ? clamp(BASES[sh.base].block + (m.block || 0) + Math.max(0, S.dex - 15) * 0.5, 0, 75) : 0;
  S.frw = m.frw || 0; S.ias = (m.ias || 0) + (br ? br.ias : 0); S.fcr = m.fcr || 0; S.leech = (m.leech || 0) + (br ? br.leech : 0); S.manaLeech = m.manaLeech || 0; S.regen = (m.regen || 0) + L('unbroken'); S.thorns = m.thorns || 0; S.mf = m.mf || 0; S.gf = m.gf || 0;
  S.fireDmgPct = (m.fireDmgPct || 0) + 18 * L('pyrelore'); S.coldDmgPct = (m.coldDmgPct || 0) + 18 * L('winterheart'); S.boneDmgPct = (m.boneDmgPct || 0) + 18 * L('osseinmastery');
  S.manaRegen = 1 + 0.3 * L('wellspring');
  extraRecalc(p, S, m, L);
  if (p.life === undefined) { p.life = S.maxLife; p.mana = S.maxMana; p.stam = S.maxStam; }
  p.life = Math.min(p.life, S.maxLife); p.mana = Math.min(p.mana, S.maxMana); p.stam = Math.min(p.stam, S.maxStam);
  return S;
}
function meetsReqRaw(it, p) { const r = itemReqs(it); return p.level >= r.lvl && p.attr.str + 20 >= r.str && p.attr.dex + 20 >= r.dex && (p.attr.str + eqBonus(p, 'str') >= r.str) && (p.attr.dex + eqBonus(p, 'dex') >= r.dex); }
function eqBonus(p, k) { let v = 0; for (const s of EQ_SLOTS) { const it = p.equip[s]; if (it) { const m = itemMods(it); v += m[k] || 0; } } return v; }
