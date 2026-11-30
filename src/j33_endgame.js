// ===================== v32: endgame =====================
// 1. Endgame uniques (level 30), only from Blackfire, high rift tiers, uber bosses and the weekly challenge
// 2. Ancient and Primal items (stronger rolls of uniques and set items) on Blackfire
// 3. Uber bosses in the Hollow Rift (3 Rift Keys each)
// 4. Respec of attributes and skills from the character sheet (in town)
// 5. Weekly challenge rift: same modifiers for the whole week, one big reward per week
UNIQUES.push(
  { id: 'eg_kiln', eg: true, noDrop: true, name: 'Emberheart, the Last Kiln', base: 'choirstaff', lvl: 30, power: 'starfall', mods: { allSkills: 3, fireDmgPct: 60, fcr: 30, mana: 120, resFire: 30 }, lore: 'The final kiln of the Ember Wardens, folded into a staff before the fire could go out.' },
  { id: 'eg_oath', eg: true, noDrop: true, name: 'Oathsunder', base: 'cleaver', lvl: 30, power: 'stormcall', mods: { ed: 260, ias: 30, leech: 8, life: 80, ar: 200 }, lore: 'Forged to break a promise that a whole kingdom had sworn.' },
  { id: 'eg_marrow', eg: true, noDrop: true, name: "The Marrow-King's Sceptre", base: 'gravewand', lvl: 30, power: 'spectral', mods: { allSkills: 3, boneDmgPct: 70, fcr: 25, life: 60, mana: 80 }, lore: 'It remembers every bone it has ever commanded, and calls them by name.' },
  { id: 'eg_tide', eg: true, noDrop: true, name: 'The Drowned Tide', base: 'tidespear', lvl: 30, power: 'frostheart', mods: { ed: 240, tideDmgPct: 70, coldMin: 15, coldMax: 35, life: 70 }, lore: 'When it is thrown, the dead sea briefly remembers that it once had waves.' },
  { id: 'eg_wyrm', eg: true, noDrop: true, name: 'Wyrmsigh', base: 'wyrmbow', lvl: 30, power: 'emberwake', mods: { ed: 230, ias: 25, fireMin: 15, fireMax: 40, dex: 25 }, lore: 'Strung with the last breath of a wyrm that died laughing.' },
  { id: 'eg_carapace', eg: true, noDrop: true, name: 'Carapace of the Hollow', base: 'saltplate', lvl: 30, power: 'thornmail', mods: { defPct: 220, resAll: 35, life: 140, thorns: 40 }, lore: 'There was nothing inside the Hollow King. This is what held the nothing together.' },
  { id: 'eg_watch', eg: true, noDrop: true, name: 'Helm of the Sunken Watch', base: 'visor', lvl: 30, power: 'wardstone', mods: { defPct: 180, allSkills: 2, life: 90, mf: 40 }, lore: 'Its last wearer kept watch under the waves for a hundred years.' },
  { id: 'eg_pilgrim', eg: true, noDrop: true, name: 'Steps of the Last Pilgrim', base: 'greaves', lvl: 30, power: 'bloodpact', mods: { frw: 40, resAll: 25, life: 60, dex: 15, defPct: 120 }, lore: 'They walked to Stillhold and back, and never stopped walking.' },
  { id: 'eg_kilnhands', eg: true, noDrop: true, name: 'Kiln-Hands', base: 'chaingloves', lvl: 30, power: 'emberwake', mods: { ias: 30, fcr: 20, str: 20, leech: 6, defPct: 120 }, lore: 'Still warm. Always warm.' },
  { id: 'eg_girdle', eg: true, noDrop: true, name: 'Girdle of Cinders', base: 'studded', lvl: 30, power: 'wardstone', mods: { life: 110, defPct: 150, regen: 10, resFire: 40, vit: 15 }, lore: 'Each link is a coal that refused to die.' },
  { id: 'eg_eclipse', eg: true, noDrop: true, name: 'Eclipse Band', base: 'ring', lvl: 30, power: 'starfall', mods: { allSkills: 2, leech: 6, mf: 35, resAll: 20, mana: 60 }, lore: 'Worn by whoever stands between the sun and the sea.' },
  { id: 'eg_veil', eg: true, noDrop: true, name: 'Veil of the March', base: 'amulet', lvl: 30, power: 'spectral', mods: { allSkills: 3, life: 80, resAll: 30, fcr: 15 }, lore: 'The whole of the Hollowmarch, folded small enough to hang around a neck.' },
  { id: 'eg_bastion', eg: true, noDrop: true, name: 'Bastion of Ash', base: 'tower', lvl: 30, power: 'thornmail', mods: { block: 30, defPct: 200, resAll: 40, life: 100 }, lore: 'The wall of Cinderwatch fell. This piece of it did not.' },
);
const EG_UNIQ = () => UNIQUES.filter(u => u.eg && BASES[u.base]);
function makeEndgameUnique(ilvl, tierBoost = 0) {
  const u = pick(EG_UNIQ()); const it = newItem(u.base, { ilvl: Math.max(ilvl, 32) }); makeUnique(it, u); rollTier(it, tierBoost); return it;
}
// ---- ancient / primal ----
const TIER_INFO = { ancient: { name: 'Ancient', base: 1.3, mod: 1.25, col: '#ff8a3a', desc: 'Ancient: +30% base damage and defence, +25% to every property' }, primal: { name: 'Primal', base: 1.5, mod: 1.45, col: '#ff4a4a', desc: 'Primal: +50% base damage and defence, +45% to every property, +1 to all skills' } };
const endgameOn = () => { const p = G.player; return !!p && ((p.difficulty || 0) === 2 || (G.zone && G.zone.id === 'rift' && G.rift && G.rift.tier >= 8)); };
function applyTier(it, tier) {
  if (!it || it.tier || !TIER_INFO[tier]) return it; const T = TIER_INFO[tier]; it.tier = tier;
  if (it.dmg) it.dmg = it.dmg.map(v => Math.round(v * T.base)); if (it.def) it.def = Math.round(it.def * T.base);
  const m = {}; for (const k in it.mods) { const v = it.mods[k]; m[k] = (typeof v !== 'number' || k === 'allSkills' || k.startsWith('fx_')) ? v : Math.round(v * T.mod); }
  if (tier === 'primal') m.allSkills = (m.allSkills || 0) + 1; it.mods = m; return it;
}
function rollTier(it, boost = 0) {
  if (!it || it.tier || (it.rarity !== 'unique' && it.rarity !== 'set') || it.rw) return it; const p = G.player, T = p && p.difficulty === 2 ? (p.torment || 0) : 0;
  if (!endgameOn() && !boost) return it;
  const primal = (T >= 4 ? 0.003 * T : 0) + boost * 0.12, ancient = 0.08 + 0.012 * T + boost;
  if (chance(primal)) applyTier(it, 'primal'); else if (chance(ancient)) applyTier(it, 'ancient'); return it;
}
genGear = wrap(genGear, function (orig, ilvl, mf = 0, force) {
  let it = orig(ilvl, mf, force);
  try {
    if (it && it.rarity === 'unique' && !it.rw && endgameOn()) { const T = G.player.torment || 0; if (chance(0.2 + 0.02 * T)) { it = makeEndgameUnique(ilvl); return it; } }
    rollTier(it);
  } catch (e) { console.warn('endgame gear', e); }
  return it;
});
itemName = wrap(itemName, function (orig, it) { const n = orig(it); return it && it.tier && TIER_INFO[it.tier] ? TIER_INFO[it.tier].name + ' ' + n : n; });
itemColor = wrap(itemColor, function (orig, it) { return it && it.tier === 'primal' ? TIER_INFO.primal.col : orig(it); });
itemTipHTML = wrap(itemTipHTML, function (orig, it, ctx) { let h = orig(it, ctx); if (it && it.tier && TIER_INFO[it.tier]) h += `<div style="color:${TIER_INFO[it.tier].col};font-size:12px;margin-top:4px">✸ ${TIER_INFO[it.tier].desc}</div>`; if (it && it.uniq && UNIQUES.find(u => u.id === it.uniq && u.eg)) h += `<div style="color:#d070ff;font-size:12px">Endgame unique · Blackfire, rift tier 8+, uber bosses</div>`; return h; });
itemValue = wrap(itemValue, function (orig, it) { const v = orig(it); return it && it.tier ? v * (it.tier === 'primal' ? 4 : 2) : v; });
{ const st = LOOTFX.style.bind(LOOTFX); LOOTFX.style = it => { const S = st(it); if (!S || !it || !it.tier) return S; return it.tier === 'primal' ? { ...S, col: 0xff3a3a, pool: 3.8 } : { ...S, pool: S.pool * 1.15 }; }; }

// ---- weekly challenge ----
const weekId = () => Math.floor((Date.now() / 86400000 + 3) / 7); // weeks start on Monday
function weekRng(w) { let a = (w * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function weeklySpec(p) {
  const w = weekId(), r = weekRng(w), mk = Object.keys(RIFT_MODS), mods = []; while (mods.length < 3) { const k = mk[Math.floor(r() * mk.length)]; if (!mods.includes(k)) mods.push(k); }
  const th = Object.keys(RIFT_THEMES), theme = th[Math.floor(r() * th.length)]; const tier = clamp((p.riftMax || 2) + 1 + Math.floor(r() * 2), 3, 30); return { w, mods, theme, tier };
}
const weeklyDone = p => (p.quests['weekly#'] || 0) === weekId();
function startWeekly() { const p = G.player, S = weeklySpec(p); UI.close && UI.close('way'); startRift(S.tier, { mods: S.mods, theme: S.theme }); if (G.rift) { G.rift.weekly = S.w; ZONES.rift.sub = 'Weekly challenge · ' + ZONES.rift.sub; } }
function weeklyReward(m) {
  const p = G.player; if (weeklyDone(p)) return; p.quests['weekly#'] = weekId(); p.quests['weeklyN#'] = (p.quests['weeklyN#'] || 0) + 1;
  const lvl = Math.max(m.lvl, 32), list = [makeEndgameUnique(lvl, 0.35), genGear(lvl + 2, 300, 'set'), genGear(lvl + 2, 300, 'unique'), makeRune(pick(['velk', 'drath']))];
  const zone = G.zone; list.forEach((it, i) => later(0.4 + i * 0.12, () => { if (G.zone === zone) spawnLoot(it, m.x, m.z, 0, 2.5); }));
  for (let i = 0; i < 4; i++) spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(80, 140)), 2.5);
  p.riftKeys = (p.riftKeys || 0) + 3; later(1.4, () => toast('Weekly challenge complete! +3 Rift Keys and a cache of endgame treasure. A new challenge opens on Monday.', '#d070ff')); AudioSys.play('quest'); saveGame();
}

// ---- uber bosses ----
const UBERS = {
  matriarch: { name: 'Vharra, the Thorn Eternal', short: 'Vharra', col: 0x88ff44 },
  regent: { name: 'Ozrael, the Unshattered', short: 'Ozrael', col: 0x9ad8ff },
  hollowking: { name: 'The Hollow King Ascendant', short: 'Hollow King', col: 0xff9a3a },
};
const UBER_COST = 3;
function startUber(kind) {
  const p = G.player, U = UBERS[kind]; if (!U) return;
  if ((p.difficulty || 0) !== 2) { toast('Uber bosses only answer on Blackfire difficulty.', '#d2423a'); AudioSys.play('error'); return; }
  if ((p.riftKeys || 0) < UBER_COST) { toast(`You need ${UBER_COST} Rift Keys to call an uber boss.`, '#d070ff'); AudioSys.play('error'); return; }
  p.riftKeys -= UBER_COST; UI.close && UI.close('way');
  startRift(10, { mods: ['hardened'] }); if (!G.rift) return; const R = G.rift; R.done = true; R.uber = kind; R.need = 0; ZONES.rift.sub = 'Uber boss · ' + U.name;
  const z = G.zone; for (const m of z.monsters) { if (m.mesh && m.mesh.parent) m.mesh.parent.remove(m.mesh); } z.monsters.length = 0;
  let x = p.x, y = p.z; for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, d = rnd(7, 11), X = p.x + Math.cos(a) * d, Y = p.z + Math.sin(a) * d; if (circleFree(X, Y, 1.5) && losClear(p.x, p.z, X, Y, 0.3)) { x = X; y = Y; break; } }
  z.bossCenter = [x, y];
  const T = p.torment || 0, lv = 50; const b = spawnMonster(z, kind, x, y, lv, { name: U.name });
  b.boss = true; b.uber = kind; b.life = b.maxLife = Math.round(b.maxLife * 4); b.dmg = b.dmg.map(v => Math.round(v * 1.3)); b.xp *= 3; b.state = 'chase'; b.aggro = 60; b.rig.root.scale.multiplyScalar(1.15);
  later(0.6, () => { FX.ring(x, y, U.col, 6, 1.2); FX.burst(x, 1.5, y, U.col, 160, 7, { size: 0.55 }); AudioSys.play('roar'); G.shake = 0.5; toast(`${U.name} answers your call!`, '#ff6a3a'); });
}
killMonster = wrap(killMonster, function (orig, m, src) {
  const was = !m.dead; const r = orig(m, src);
  try {
    if (was && m.uber) { const p = G.player, zone = G.zone, k = 'uber#' + m.uber; p.quests[k] = (p.quests[k] || 0) + 1;
      const all = Object.keys(UBERS).every(u => (p.quests['uber#' + u] || 0) > 0);
      const list = [makeEndgameUnique(m.lvl, 0.3), makeEndgameUnique(m.lvl, 0.3), genGear(m.lvl + 2, 400, 'set')]; if (chance(0.5)) list.push(makeEndgameUnique(m.lvl, 0.3));
      list.forEach((it, i) => later(0.8 + i * 0.15, () => { if (G.zone === zone) spawnLoot(it, m.x, m.z, 0, 2.5); }));
      later(2, () => toast(`${UBERS[m.uber].name} is vanquished! (${p.quests[k]} kill${p.quests[k] > 1 ? 's' : ''})${all && !p.quests['uberAll#'] ? ' All three uber bosses have fallen: a Primal relic answers.' : ''}`, '#ff6a3a'));
      if (all && !p.quests['uberAll#']) { p.quests['uberAll#'] = 1; const u = pick(EG_UNIQ()), it = newItem(u.base, { ilvl: Math.max(m.lvl, 32) }); makeUnique(it, u); applyTier(it, 'primal'); later(1.6, () => { if (G.zone === zone) spawnLoot(it, m.x, m.z, 0, 2); }); }
      saveGame(); }
    if (was && m.tag === 'guardian' && G.rift && G.rift.weekly) weeklyReward(m);
  } catch (e) { console.warn('endgame kill', e); }
  return r;
});
UI.renderRift = wrap(UI.renderRift, function (orig) {
  orig.call(this); const p = G.player, el = $('#pWay'); if (!el) return;
  const S = weeklySpec(p), done = weeklyDone(p), Tm = RIFT_THEMES[S.theme];
  const left = Math.max(0, (weekId() + 1) * 7 - 3 - Date.now() / 86400000), d = Math.floor(left), h = Math.floor((left - d) * 24);
  let html = `<div class="egbox"><h3>Weekly challenge</h3><div class="egsub">Tier ${S.tier}${Tm ? ' · ' + esc(Tm.name) : ''} · ${S.mods.map(k => RIFT_MODS[k].name).join(', ')}</div>
    <div class="egsub">Seal it for an endgame unique, a set item, a high rune, gold and 3 Rift Keys. No key needed. Resets in ${d}d ${h}h.</div>
    <button class="btn" id="bWeekly"${done ? ' disabled' : ''}>${done ? 'Completed this week ✓' : 'Enter the weekly rift'}</button></div>`;
  const bf = (p.maxDiff || 0) >= 2;
  html += `<div class="egbox"><h3>Uber bosses</h3><div class="egsub">${bf ? `Blackfire only. ${UBER_COST} Rift Keys each. Guaranteed endgame uniques, with a much higher chance of Ancient and Primal.` : 'Unlocked once you reach Blackfire difficulty.'}</div>
    ${Object.entries(UBERS).map(([k, U]) => `<button class="btn" data-uber="${k}"${bf && (p.difficulty || 0) === 2 ? '' : ' disabled'}>${esc(U.name)}${p.quests['uber#' + k] ? ` <span style="color:var(--dim)">(${p.quests['uber#' + k]})</span>` : ''}</button>`).join('')}</div>`;
  el.insertAdjacentHTML('beforeend', html);
  const bw = $('#bWeekly'); if (bw && !done) bw.onclick = () => { this.close('way'); startWeekly(); };
  el.querySelectorAll('[data-uber]').forEach(b => b.onclick = () => { this.close('way'); startUber(b.dataset.uber); });
  if (typeof fitPanel === 'function') try { fitPanel(el); } catch (e) { }
});

// ---- respec ----
const respecCost = p => p.quests['respec#'] ? Math.round(200 * p.level * (1 + p.level / 10)) : 0;
function doRespec() {
  const p = G.player, C = CLASSES[p.cls], cost = respecCost(p);
  if (!ZONES[G.zone.id].safe) { toast('You can only reset your points in town.', '#9a968e'); AudioSys.play('error'); return; }
  if (p.gold < cost) { toast(`Resetting costs ${cost} gold.`, '#9a968e'); AudioSys.play('error'); return; }
  p.gold -= cost; p.quests['respec#'] = (p.quests['respec#'] || 0) + 1;
  let sp = 0; for (const k in p.skills) sp += p.skills[k] || 0; p.skillPts += sp; p.skills = {};
  let at = 0; for (const k in C.base) { at += Math.max(0, (p.attr[k] || 0) - C.base[k]); p.attr[k] = C.base[k]; } p.statPts += at;
  for (const k in p.binds) { if (typeof p.binds[k] === 'string' && p.binds[k] !== 'attack') p.binds[k] = 'attack'; else if (p.binds[k] && typeof p.binds[k] === 'object') for (const j in p.binds[k]) if (p.binds[k][j] !== 'attack') p.binds[k][j] = 'attack'; }
  recalc(p); p.life = Math.min(p.life, p.S.maxLife); p.mana = Math.min(p.mana, p.S.maxMana);
  FX.burst(p.x, 1.4, p.z, 0xc9a463, 60, 4, { size: 0.4 }); AudioSys.play('level', 0.6); toast(`Your points are returned: ${at} attribute and ${sp} skill points.`, '#c9a463');
  UI.renderChar(); if (UI.renderSkills) try { UI.renderSkills(); } catch (e) { } if (UI.renderBelt) try { UI.renderBelt(); } catch (e) { } saveGame();
}
UI.renderChar = wrap(UI.renderChar, function (orig) {
  orig.call(this); const el = $('#pChar'), p = G.player; if (!el || !p) return; const town = G.zone && ZONES[G.zone.id] && ZONES[G.zone.id].safe, cost = respecCost(p);
  el.insertAdjacentHTML('beforeend', `<div class="egbox"><button class="btn" id="bRespec"${town ? '' : ' disabled'}>Reset attributes and skills ${cost ? `(${cost} gold)` : '(first one is free)'}</button>${town ? '' : '<div class="egsub">Only in town.</div>'}</div>`);
  const b = $('#bRespec'); if (b && town) b.onclick = () => { if (b.dataset.sure) doRespec(); else { b.dataset.sure = 1; b.textContent = 'Tap again to confirm the reset'; } };
});
{ const st = document.createElement('style'); st.textContent = `.egbox{margin-top:10px;padding:8px;border:1px solid #3a2e22;border-radius:6px;background:rgba(20,14,10,.5)}.egbox h3{margin:0 0 4px;font-size:15px;color:#d070ff}.egsub{font-size:12px;color:var(--dim);margin-bottom:6px}.egbox .btn{display:block;width:100%;margin-top:4px;text-align:left}.egbox .btn[disabled]{opacity:.5}`; document.head.appendChild(st); }
window.__EG = { startUber, startWeekly, weeklySpec, makeEndgameUnique, applyTier, doRespec, UBERS, UNIQUES, ZONES };
