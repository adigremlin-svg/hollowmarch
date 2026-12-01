// ===================== v6: LOOT FILTER, COMPARISON, TUTORIAL, ACHIEVEMENTS, STASH TABS, HARDCORE =====================
// ---------- loot filter ----------
const LOOTF = { lvl: 0, names: ['Show every item', 'Hide plain gear', 'Hide plain and magic gear'] };
try { LOOTF.lvl = clamp(+(lsGet('hollowmarch_lootf') || 0) || 0, 0, 2); } catch (e) { }
const GEAR_SLOTS = new Set(['weapon', 'shield', 'head', 'torso', 'ring', 'amulet', 'belt', 'gloves', 'boots']);
function lootHidden(it) {
  if (!it || LOOTF.lvl === 0) return false; const B = BASES[it.base]; if (!B || !GEAR_SLOTS.has(B.slot) || B.charm) return false;
  if (it.rarity === 'normal') return !(it.sockets >= 2); // socketed bases are runeword material: always show
  return LOOTF.lvl >= 2 && it.rarity === 'magic';
}
function applyLootFilter() { if (!G.zone) return; for (const L of G.zone.loot) { L.hidden = lootHidden(L.it); if (L.mesh) L.mesh.visible = !L.hidden; } }
function setLootFilter(v) { LOOTF.lvl = v; lsSet('hollowmarch_lootf', String(v)); applyLootFilter(); toast(LOOTF.names[v] + '.', '#c9a463'); }
function lootFilterHTML() { return `<div class="vol">Loot<select id="lootSel">${LOOTF.names.map((n, i) => `<option value="${i}"${LOOTF.lvl === i ? ' selected' : ''}>${n}</option>`).join('')}</select></div>`; }
function bindLootFilter() { const s = $('#lootSel'); if (s) s.onchange = () => setLootFilter(+s.value); }

// ---------- item comparison in tooltips ----------
const SLOT_OF = { weapon: ['rh'], shield: ['lh'], head: ['head'], torso: ['torso'], ring: ['ringL', 'ringR'], amulet: ['amulet'], belt: ['belt'], gloves: ['gloves'], boots: ['boots'] };
function totalMods(it) { const B = BASES[it.base], all = {}; addMods(all, B.mods || {}); addMods(all, it.mods || {}); if (it.rw) addMods(all, RUNEWORDS.find(x => x.id === it.rw).mods); if (it.socketed && it.socketed.length) addMods(all, socketMods(it)); return all; }
function compareHTML(it) {
  const p = G.player; if (!p || !it) return ''; const B = BASES[it.base]; const slots = SLOT_OF[B && B.slot]; if (!slots) return '';
  if (Object.values(p.equip).includes(it) || (p.swap && (p.swap.rh === it || p.swap.lh === it))) return '';
  if (B.slot === 'ring' && (!p.equip.ringL || !p.equip.ringR)) return `<div class="cmp"><span class="up">A ring finger is free: this is pure gain.</span></div>`;
  let o = p.equip[slots[0]];
  if (B.slot === 'ring') { const a = p.equip.ringL, b = p.equip.ringR; o = Object.keys(totalMods(a)).length <= Object.keys(totalMods(b)).length ? a : b; }
  if (!o) return `<div class="cmp"><span class="up">Nothing worn in this slot: this is pure gain.</span></div>`;
  if (o === it) return '';
  const rows = [], fmt = (lbl, d) => d ? `<div class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${lbl} ${d > 0 ? '+' : ''}${d}</div>` : '';
  const OB = BASES[o.base];
  if (B.dmg && OB.dmg) { const a = itemDmg(it), b = itemDmg(o); rows.push(fmt('average damage', Math.round((a[0] + a[1] - b[0] - b[1]) / 2))); }
  if (B.def && OB.def) rows.push(fmt('defense', itemDef(it) - itemDef(o)));
  const A = totalMods(it), Bm = totalMods(o), gain = {}, lose = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(Bm)])) { const a = A[k], b = Bm[k];
    if (typeof (a ?? 0) === 'number' && typeof (b ?? 0) === 'number') { const d = (a || 0) - (b || 0); if (d > 0) gain[k] = d; else if (d < 0) lose[k] = -d; }
    else if (JSON.stringify(a) !== JSON.stringify(b)) { if (a !== undefined) gain[k] = a; if (b !== undefined) lose[k] = b; } }
  let lines = ''; try { lines = modLines(gain).map(l => `<div class="up">▲ ${esc(l)}</div>`).join('') + modLines(lose).map(l => `<div class="dn">▼ ${esc(l)}</div>`).join(''); } catch (e) { }
  const body = rows.join('') + lines; if (!body) return `<div class="cmp"><div class="g">Same as your ${esc(itemName(o))}.</div></div>`;
  return `<div class="cmp"><div class="g">Compared with your ${esc(itemName(o))}:</div>${body}</div>`;
}

// ---------- tutorial for new heroes ----------
const TUT_FLAGS = { talk: 0, inv: 0 };
const TUT = [
  { t: () => TOUCH.on ? 'Drag the stick at the bottom left to walk, or tap the ground to walk there.' : 'Left-click the ground to walk there. Hold the button down to keep walking.', done: (p, s) => Math.hypot(p.x - s.x0, p.z - s.z0) > 6 },
  { t: () => `Speak with the elder by the fire: ${TOUCH.on ? 'tap' : 'click'} them. They have your first task.`, done: () => TUT_FLAGS.talk },
  { t: () => `Leave camp along the road. The map (${TOUCH.on ? 'Map button' : 'Tab'}) marks exits in yellow.`, done: p => G.zone && !ZONES[G.zone.id].safe },
  { t: () => TOUCH.on ? 'Tap a monster or hold the big attack button. The round buttons beside it cast your skills at the nearest foe.' : 'Left-click monsters to attack. Right-click uses your right-hand skill toward the cursor.', done: (p, s) => p.kills - s.k0 >= 3 },
  { t: () => TOUCH.on ? 'Tap glowing items on the ground to pick them up. The Loot button shows their names.' : 'Click items on the ground to pick them up. Hold Alt to see their names, or press Z to keep them shown.', done: (p, s) => p.inv.items.length > s.inv0 || p.gold > s.g0 },
  { t: () => `Open your pack (${TOUCH.on ? 'the I button' : 'I'}). Tooltips compare new gear with what you wear: ▲ is better, ▼ is worse.`, done: () => TUT_FLAGS.inv },
  { t: () => `When you level up, spend attribute points (${TOUCH.on ? 'C button' : 'C'}) and skill points (${TOUCH.on ? 'T button' : 'T'}).`, done: p => p.level >= 2 && p.skillPts === 0 && p.statPts === 0, wait: 40 },
  { t: () => `Potions sit in your belt. ${TOUCH.on ? 'The red button drinks a healing potion.' : 'Keys 1 to 4 drink them.'} A Rift Scroll (${TOUCH.on ? 'Portal button' : 'P'}) takes you back to town.`, wait: 12 },
  { t: () => `That is the basics. ${TOUCH.on ? 'Menu, then Help' : 'The ? key'} lists every control. Good hunting.`, wait: 9 },
];
const TUTS = { x0: 0, z0: 0, k0: 0, inv0: 0, g0: 0, t: 0, shown: -1 };
function tutBox() { let b = $('#tut'); if (!b) { b = document.createElement('div'); b.id = 'tut'; b.hidden = true; $('#app').appendChild(b); b.addEventListener('click', e => { const a = e.target.closest('[data-tut]'); if (!a || !G.player) return; AudioSys.play('click'); if (a.dataset.tut === 'skip') { G.player.tut = -1; b.hidden = true; } else tutAdvance(G.player); }); } return b; }
function tutStart(p) { TUTS.x0 = p.x; TUTS.z0 = p.z; TUTS.k0 = p.kills || 0; TUTS.inv0 = p.inv.items.length; TUTS.g0 = p.gold; TUTS.t = 0; TUTS.shown = -1; }
function tutAdvance(p) { p.tut++; tutStart(p); if (p.tut >= TUT.length) { p.tut = -1; tutBox().hidden = true; } AudioSys.play('quest', 0.35); }
function updateTutorial(dt) {
  const p = G.player, b = tutBox(); if (!p || p.tut === undefined || p.tut < 0 || inTitle) { if (!b.hidden) b.hidden = true; return; }
  const S = TUT[p.tut]; if (!S) { p.tut = -1; return; } TUTS.t += dt;
  if (TUTS.shown !== p.tut) { TUTS.shown = p.tut; b.innerHTML = `<div class="tt">Tip ${p.tut + 1} of ${TUT.length}</div><div>${S.t()}</div><div class="tb2"><button class="btn" data-tut="next">${S.done ? 'Skip tip' : 'Got it'}</button><button class="btn" data-tut="skip">End tutorial</button></div>`; }
  b.hidden = !!(UI.anyLeft() && TOUCH.on) || G.paused || p.dead;
  if (S.done ? (S.done(p, TUTS) && TUTS.t > 1.2) : TUTS.t > (S.wait || 10)) tutAdvance(p);
  else if (S.done && S.wait && TUTS.t > S.wait) tutAdvance(p);
}

// ---------- achievements ----------
const ACHS = [
  ['firstblood', 'First Blood', 'Slay your first monster.', p => p.kills >= 1, 100],
  ['slayer', 'Slayer', 'Slay 500 monsters.', p => p.kills >= 500, 2500],
  ['legion', 'Legion of One', 'Slay 3,000 monsters.', p => p.kills >= 3000, 12000],
  ['lvl10', 'Tempered', 'Reach level 10.', p => p.level >= 10, 800],
  ['lvl20', 'Hardened', 'Reach level 20.', p => p.level >= 20, 4000],
  ['lvl30', 'Legend of the March', 'Reach level 30.', p => p.level >= 30, 15000],
  ['vharra', 'Thornbreaker', 'Defeat Vharra in the Thorned Sanctum.', p => p.quests.matriarch >= 2, 1500],
  ['morwen', 'Vespers Silenced', 'Defeat the Abbess of the Drowned Chapel.', p => p.quests.vespers >= 2, 1500],
  ['regent', 'Glass Breaker', 'Defeat Ozrael, the Glass Regent.', p => p.quests.regent >= 2, 4000],
  ['king', 'Kingslayer', 'Defeat the Hollow King.', p => p.quests.king >= 2, 8000],
  ['unwept', 'Tears Dried', 'Defeat the Unwept Crown in its vault.', p => (p.unwept || 0) >= 1, 15000],
  ['rift5', 'Riftwalker', 'Seal a tier 5 Hollow Rift.', p => (p.riftMax || 0) >= 5, 4000],
  ['rift10', 'Rift Breaker', 'Seal a tier 10 Hollow Rift.', p => (p.riftMax || 0) >= 10, 12000],
  ['atlas', 'Cartographer', 'Seal 5 map rifts.', p => (p.atlas || 0) >= 5, 5000],
  ['lore6', 'Archivist', 'Find 6 lore pages.', p => Object.keys(p.lore || {}).length >= 6, 2000],
  ['lore12', 'Keeper of the March', 'Find all 12 lore pages.', p => Object.keys(p.lore || {}).length >= 12, 8000],
  ['events', 'Good Samaritan', 'Complete 5 zone events.', p => (p.evDone || 0) >= 5, 3000],
  ['set', 'Matched Pair', 'Wear every piece of a set.', p => Object.entries(p.setN || {}).some(([k, n]) => SETS[k] && n >= SETS[k].pieces.length), 3000],
  ['rw', 'Runesmith', 'Wear a runeword.', p => Object.values(p.equip).some(e => e && e.rw), 2000],
  ['merc', 'Coin for Steel', 'Hire a mercenary.', p => !!p.merc, 500],
  ['rich', 'Hoarder', 'Carry 100,000 gold.', p => p.gold >= 100000, 0],
  ['diff', 'Into the Blackfire', 'Unlock the hardest difficulty.', p => (p.maxDiff || 0) >= 2, 20000],
  ['hc', 'No Second Chances', 'Reach level 15 as a Hardcore hero.', p => p.hardcore && p.level >= 15, 10000],
];
let achT = 0;
function updateAchievements(dt) {
  const p = G.player; if (!p || inTitle) return; achT -= dt; if (achT > 0) return; achT = 1; p.ach = p.ach || {};
  for (const [id, name, desc, test, gold] of ACHS) { if (p.ach[id]) continue; let ok = false; try { ok = test(p); } catch (e) { } if (!ok) continue;
    p.ach[id] = Date.now(); if (gold) p.gold += gold; AudioSys.play('quest', 0.7); toast(`Achievement: ${name}${gold ? ` (+${gold.toLocaleString('en')} gold)` : ''}`, '#ffd76a'); UI.dirty = true; saveGame(); break; }
}
function achHTML() { const p = G.player, a = p.ach || {}, n = Object.keys(a).length;
  return `<h2 style="margin-top:14px">Achievements</h2><div style="font-size:13px;color:var(--dim);margin-bottom:6px">${n} of ${ACHS.length} earned.</div>` +
    ACHS.map(([id, name, desc, , gold]) => `<div style="font-size:13px;margin:2px 0;color:${a[id] ? '#ffd76a' : '#6a6458'}">${a[id] ? '★' : '☆'} <b>${esc(name)}</b>: ${esc(desc)}${gold ? ` <span style="color:${a[id] ? '#c9a463' : '#555'}">${gold.toLocaleString('en')} g</span>` : ''}</div>`).join(''); }

// ---------- stash tabs ----------
const STASH_TABS = 3;
function ensureStash(p) {
  if (p.stashTabs && p.stashTabs[0] instanceof Grid) return; const raw = Array.isArray(p.stashTabs) ? p.stashTabs : []; const tabs = [p.stash];
  for (let i = 0; i < STASH_TABS - 1; i++) { const g = new Grid(STASH_W, STASH_H); (raw[i] || []).forEach(e => g.add(e.it, e.x, e.y)); tabs.push(g); }
  p.stashTabs = tabs; p.stashTab = 0; p.stash = tabs[0];
}
function stashTabsHTML(p) { ensureStash(p); return `<div class="stabs">${p.stashTabs.map((g, i) => `<button class="btn${i === p.stashTab ? ' on' : ''}" data-st="${i}">${['I', 'II', 'III'][i]} <span style="opacity:.6">(${g.items.length})</span></button>`).join('')}</div>`; }
function bindStashTabs(el, U) { el.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const p = G.player; p.stashTab = +b.dataset.st; p.stash = p.stashTabs[p.stashTab]; AudioSys.play('click'); U.renderStash(); }); }

// ---------- hardcore ----------
function hardcoreDeath(p) {
  p.hcDead = true; lsDel(SAVE_KEY); hotData = null;
  setTimeout(() => { const d = $('#death'); d.dataset.hc = '1'; d.innerHTML = `<h2>Your legend ends</h2><div style="color:#bfae92;max-width:520px;text-align:center;padding:0 16px">${esc(p.name)} the ${esc(CLASSES[p.cls].name)} fell at level ${p.level} in ${esc(ZONES[G.zone.id].name)}. Hardcore heroes do not rise again; the March will remember the name.</div><button class="btn" id="bHcEnd">Return to the title</button>`; d.hidden = false;
    $('#bHcEnd').onclick = () => { d.hidden = true; if (G.zone) scene.remove(G.zone.group); showTitle(); }; }, 1700);
}
function restoreDeathScreen() { const d = $('#death'); if (d.dataset.hc) { delete d.dataset.hc; d.innerHTML = `<h2>You have fallen</h2><div style="color:#bfae92">The Wardens drag you back to the fire. Some of your coin is lost in the mire.</div><button class="btn" id="bRespawn">Rise in Cinderwatch</button>`; $('#bRespawn').onclick = respawn; } }

// ---------- per-frame ----------
function updateV6(dt) { updateTutorial(dt); updateAchievements(dt); autoMana(dt); updateBounty(dt); }
Object.assign(window.__V, { playerDie, compareHTML, lootHidden, ensureStash }); // debug hooks
// ---------- landscape on phones held upright ----------
let ROTPREF = true; try { ROTPREF = lsGet('hollowmarch_rot') !== '0'; } catch (e) { }
function spt(vx, vy) { return ROT ? [innerWidth - vy, vx] : [vx, vy]; }
function applyRot() {
  const want = ROTPREF && typeof TOUCH !== 'undefined' && TOUCH.on && innerHeight > innerWidth; ROT = want;
  document.documentElement.classList.toggle('rot', ROT); const a = $('#app'); if (!a) return;
  if (ROT) { a.style.width = innerHeight + 'px'; a.style.height = innerWidth + 'px'; } else { a.style.width = ''; a.style.height = ''; }
}
function tryLandscape() { // real fullscreen + orientation lock where the browser allows it (Android); the CSS rotation covers the rest
  if (!TOUCH.on || !ROTPREF || document.fullscreenElement) return; const el = document.documentElement;
  try { const pr = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null; if (pr && pr.then) pr.then(() => { try { const q = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (q && q.catch) q.catch(() => { }); } catch (e) { } }).catch(() => { }); } catch (e) { }
}
function rotMenuHTML() { return `<label class="vol"><input type="checkbox" id="rotChk"${ROTPREF ? ' checked' : ''} style="flex:0">Landscape on a phone held upright</label>`; }
function bindRotMenu() { const c = $('#rotChk'); if (c) c.onchange = () => { ROTPREF = c.checked; lsSet('hollowmarch_rot', ROTPREF ? '1' : '0'); onResize(); }; }
// ---------- automatic mana potions (life stays manual) ----------
let AUTOMANA = true; try { AUTOMANA = lsGet('hollowmarch_automana') !== '0'; } catch (e) { }
let manaT = 0, manaToast = false;
function autoMana(dt) {
  const p = G.player; if (!AUTOMANA || !p || p.dead || inTitle || !G.zone || ZONES[G.zone.id].safe) return; manaT -= dt; if (manaT > 0) return; manaT = 0.25;
  if (p.mana >= p.S.maxMana * 0.2 || p.hot.some(h => h.mana > 0 && h.t > 0.3)) return;
  const need = p.S.maxMana - p.mana; let used = false;
  const bi = p.belt.findIndex(s => s.length && BASES[s[0].base].belt === 'mp'); if (bi >= 0) { drinkBelt(bi); used = true; }
  else { const list = p.inv.items.filter(e => BASES[e.it.base].belt === 'mp').sort((a, b) => BASES[a.it.base].mana - BASES[b.it.base].mana);
    const e = list.find(x => BASES[x.it.base].mana >= need * 0.6) || list[list.length - 1]; if (e) { p.inv.remove(e.it); drinkPotion(e.it); UI.dirty = true; used = true; } }
  if (used) { manaT = 1.6; if (!manaToast) { manaToast = true; toast('Mana potion drunk automatically (Menu to turn this off).', '#6a9aff'); } }
}
function manaMenuHTML() { return `<label class="vol"><input type="checkbox" id="manaChk"${AUTOMANA ? ' checked' : ''} style="flex:0">Drink mana potions automatically</label>`; }
function bindManaMenu() { const c = $('#manaChk'); if (c) c.onchange = () => { AUTOMANA = c.checked; lsSet('hollowmarch_automana', AUTOMANA ? '1' : '0'); }; }

// ---------- gambling (Games of Chance at each town's healer) ----------
function gambleBase() { const p = G.player, lv = Math.max(1, p.level); const pool = GEAR_KEYS.filter(k => BASES[k].lvl <= lv + 2 && !BASES[k].charm); const it = newItem(pick(pool), { ilvl: lv + 2 }); it.gamble = true; it.sockets = 0; return it; }
function gambleStock(g) { for (let i = 0; i < 24; i++) g.autoAdd(gambleBase()); }
function gamblePrice(it) { const lv = G.player.level; return Math.round((150 + lv * lv * 10 + lv * 60) * (BASES[it.base].twoH ? 1.2 : 1)); }
function gambleRoll(it) {
  const p = G.player, ilvl = it.ilvl || p.level + 2, x = Math.random(); let out = null;
  if (x < 0.03) { const us = UNIQUES.filter(u => u.base === it.base && u.lvl <= ilvl + 2 && !u.noDrop); if (us.length) { out = newItem(it.base, { ilvl }); makeUnique(out, pickUnique(us)); } }
  else if (x < 0.06) { const opts = []; for (const k in SETS) SETS[k].pieces.forEach((P, i) => { if (P.base === it.base && P.lvl <= ilvl + 3) opts.push([k, i]); }); if (opts.length) { const [k, i] = pickSetPiece(opts); out = makeSetItem(k, i, ilvl); } }
  if (!out) { out = newItem(it.base, { ilvl }); if (x < 0.25) makeRare(out); else makeMagic(out); }
  const col = itemColor(out); toast(`You won: ${itemName(out)}`, col); if (out.rarity === 'unique' || out.rarity === 'set') { AudioSys.play('quest'); p.gambleWin = 1; }
  return out;
}

// ---------- bounties from each town's captain ----------
function bountyZones(p) { return Object.keys(ZONES).filter(id => !ZONES[id].safe && ZONES[id].mlvl && id !== 'rift' && id !== 'vault' && (p.wps.includes(id) || p.wps.includes(homeOf(id)) && ['wild', 'barrens', 'weald', 'steppe'].includes(id))); }
function newBounty(p) {
  const zs = bountyZones(p); if (!zs.length) return null; const zone = pick(zs), elite = chance(0.4), lv = ZONES[zone].mlvl[1];
  const need = elite ? irnd(3, 5) : irnd(25, 45); return { zone, elite, need, got: 0, gold: Math.round(lv * (elite ? 260 : 180) * (1 + 0.5 * (p.difficulty || 0))), xp: Math.round(xpNeed(Math.max(1, p.level)) * 0.12) };
}
function bountyText(b) { return `${b.elite ? `Slay ${b.need} champions or uniques` : `Slay ${b.need} monsters`} in ${ZONES[b.zone].name}`; }
let bountyT = 0;
function updateBounty(dt) {
  const p = G.player, b = p && p.bounty; if (!b || b.done || !G.zone || G.zone.id !== b.zone) return; bountyT -= dt; if (bountyT > 0) return; bountyT = 0.3;
  for (const m of G.zone.monsters) { if (!m.dead || m._bc || m.ally || m.summon) continue; m._bc = 1; if (b.elite && !(m.unique || m.champ)) continue; b.got++;
    if (b.got >= b.need) { b.done = true; toast(`Bounty complete: ${bountyText(b)}. Return to a captain for your reward.`, '#ffd76a'); AudioSys.play('quest'); break; }
    if (b.elite || b.got % 10 === 0) toast(`Bounty: ${b.got} of ${b.need}`, '#c9a463'); }
}
function bountyDialog(U) { const p = G.player, b = p.bounty;
  if (b && b.done) return `<div class="qm" style="color:#ffd76a">Bounty complete: ${esc(bountyText(b))}.</div><button class="btn" data-a="bclaim">Claim ${b.gold.toLocaleString('en')} gold, experience and a prize</button>`;
  if (b) return `<div class="qm" style="color:var(--dim)">Your bounty: ${esc(bountyText(b))} (${b.got} of ${b.need}).</div><button class="btn" data-a="babandon">Abandon the bounty</button>`;
  const nb = newBounty(p); if (!nb) return ''; U.offer = nb; return `<button class="btn" data-a="btake">Take a bounty: ${esc(bountyText(nb))} (${nb.gold.toLocaleString('en')}g)</button>`; }
function bountyAction(U, a) { const p = G.player;
  if (a === 'btake' && U.offer) { p.bounty = U.offer; U.offer = null; toast('Bounty taken: ' + bountyText(p.bounty) + '.', '#c9a463'); }
  else if (a === 'babandon') { p.bounty = null; toast('Bounty abandoned.', '#9a968e'); }
  else if (a === 'bclaim' && p.bounty && p.bounty.done) { const b = p.bounty; p.gold += b.gold; gainXP(b.xp); const lv = ZONES[b.zone].mlvl[1] + 1; const prize = chance(0.5) ? makeCharm(null, lv) : genGear(lv, 150, chance(0.2) ? 'unique' : 'rare'); if (!p.inv.autoAdd(prize)) spawnLoot(prize, p.x, p.z, 0, 1); p.bountiesDone = (p.bountiesDone || 0) + 1; p.bounty = null; AudioSys.play('gold'); toast(`Reward: ${b.gold.toLocaleString('en')} gold, ${b.xp} experience and ${itemName(prize)}.`, '#ffd76a'); saveGame(); }
  UI.dirty = true; }
ACHS.push(['bounty', 'Bounty Hunter', 'Complete 10 bounties.', p => (p.bountiesDone || 0) >= 10, 5000]);
ACHS.push(['gambler', 'Lucky Hand', 'Win a unique or set item at the Games of Chance.', p => !!p.gambleWin, 2000]);
