// ===================== v135: daily missions, 7-day calendar, rested bonus, season track =====================
// - Missions: 3 small ones a day (the same three for everybody, one free swap a day) and a big one a week. Each gives
//   gold and season points at once; finishing all three opens a daily chest, the weekly one opens a bigger chest.
// - Calendar: 7 gifts, one a day. A missed day waits; it never sends the hero back to day 1.
// - Rested bonus: while a hero is away a pool fills up (5% of a level an hour, up to one level); kills give double
//   experience until the pool is empty.
// - Season track: 30 free steps of 100 points for the whole account. It takes its theme from the monthly SEASONS (j17);
//   seasonal heroes earn 20% more points and their season journey steps count too.
// Progress belongs to the account: it is the field "ret" of the hero roster, so it follows the Google account through
// the same cloud copy. Only the rested pool and the worn cosmetics belong to a hero.
const DAY = { s: null, key: null, t: 0, dirty: false, inKill: false, streak: [], tab: 'today', sig: '', el: null, note: 0, awayAt: 0 };
const DAY_STEP = 100, DAY_STEPS = 30, REST_RATE = 0.05, REST_MIN_H = 0.5;
const DP = { mission: 35, box: 25, cal: 20, week: 250, rift: 40, wrift: 150, journey: 50 }; // season points

// ---------- missions ----------
// need = how many; every one can be done by a level 1 hero, and the swap covers the rest
const DAY_M = {
  kills: { i: 'crossed-swords', n: 120, en: n => `Slay ${n} monsters`, ro: n => `Ucide ${n} de monștri` },
  elites: { i: 'crowned-skull', n: 8, en: n => `Slay ${n} champions or uniques`, ro: n => `Ucide ${n} campioni sau unici` },
  deep: { i: 'crossed-swords', n: 60, en: n => `Slay ${n} monsters in dungeons`, ro: n => `Ucide ${n} de monștri în temnițe` },
  chests: { i: 'open-treasure-chest', n: 5, en: n => `Open ${n} chests`, ro: n => `Deschide ${n} cufere` },
  shrines: { i: 'aura', n: 2, en: n => `Use ${n} shrines`, ro: n => `Folosește ${n} altare` },
  gold: { i: 'two-coins', n: 25, en: n => `Pick up ${n} piles of gold`, ro: n => `Adună ${n} de grămezi de aur` },
  maps: { i: 'footprint', n: 3, en: n => `Slay 10 monsters in each of ${n} different places`, ro: n => `Ucide câte 10 monștri în ${n} locuri diferite` },
  streak: { i: 'crossed-swords', n: 8, en: n => `Slay ${n} monsters within 8 seconds`, ro: n => `Ucide ${n} monștri în 8 secunde` },
  named: { i: 'crowned-skull', n: 1, en: () => 'Defeat a named foe or a boss', ro: () => 'Învinge un dușman cu nume sau un boss' },
  bounty: { i: 'present', n: 1, en: () => 'Complete a bounty from a captain', ro: () => 'Termină o recompensă de la un căpitan' },
};
const DAY_POOL = [['kills', 'elites', 'deep'], ['chests', 'shrines', 'gold', 'maps'], ['streak', 'named', 'bounty']];
const WEEK_M = [
  { k: 'kills', i: 'crossed-swords', n: 1000, en: n => `Slay ${n} monsters`, ro: n => `Ucide ${n} de monștri` },
  { k: 'missions', i: 'present', n: 12, en: n => `Complete ${n} daily missions`, ro: n => `Termină ${n} misiuni zilnice` },
  { k: 'elites', i: 'crowned-skull', n: 60, en: n => `Slay ${n} champions or uniques`, ro: n => `Ucide ${n} de campioni sau unici` },
  { k: 'named', i: 'crowned-skull', n: 6, en: n => `Defeat ${n} named foes or bosses`, ro: n => `Învinge ${n} dușmani cu nume sau boși` },
];
const weekM = w => WEEK_M[((w % WEEK_M.length) + WEEK_M.length) % WEEK_M.length];
DAY.pickIds = d => { const r = weekRng(d * 6151 + 77); return DAY_POOL.map(P => P[Math.floor(r() * P.length)]); };

// ---------- season ----------
const DAY_FIRST = 2027 * 12; // the first track opened in the last week of December 2026 and runs through January 2027
DAY.sid = () => { const d = new Date(); return Math.max(DAY_FIRST, d.getUTCFullYear() * 12 + d.getUTCMonth()); }; // UTC, like the daily and weekly resets
DAY.season = (sid = DAY.sid()) => SEASONS[sid % SEASONS.length];
DAY.endsIn = () => { const s = DAY.sid(); return Math.max(0, Date.UTC(Math.floor(s / 12), s % 12 + 1, 1) - Date.now()); };
const SEASON_COS = {
  embers: { hex: 0xff7a2a, soft: 0xffc080, tint: '#ffc9a0', t1: ['Hand of Ash', 'Mâna Cenușii'], t2: ['Guard of the Kiln', 'Straja Cuptorului'], t3: ['The Last Flame', 'Ultima Flacără'], trail: ['Ember Steps', 'Pași de Jar'], dye: ['Kiln-Forged Armour', 'Armură din Cuptor'], aura: ['Circle of Embers', 'Cercul Jarului'] },
  tides: { hex: 0x3ab8ff, soft: 0xb0ecff, tint: '#a8dcff', t1: ['Oath of Salt', 'Jurământul Sării'], t2: ['Eye of the Storm', 'Ochiul Furtunii'], t3: ['Voice of the Deep', 'Glasul Adâncului'], trail: ['Tidal Steps', 'Pași de Maree'], dye: ['Deepwater Armour', 'Armura Adâncului'], aura: ['Circle of Tides', 'Cercul Mareelor'] },
  thorns: { hex: 0x5ad04a, soft: 0xc8ff9a, tint: '#b8f0a0', t1: ['Mark of the Briar', 'Semnul Mărăcinelui'], t2: ['The Old Root', 'Rădăcina Veche'], t3: ['Crown of Thorns', 'Coroana de Spini'], trail: ['Briar Steps', 'Pași de Mărăcini'], dye: ['Briarbound Armour', 'Armură de Mărăcini'], aura: ['Circle of Thorns', 'Cercul Spinilor'] },
};
const COS_SLOT = { title: ['t1', 't2', 't3'], trail: ['trail'], dye: ['dye'], aura: ['aura'] };
const cosInfo = id => { const [s, k] = String(id || '').split('_'), S = Object.hasOwn(SEASON_COS, s) ? SEASON_COS[s] : null, slot = Object.keys(COS_SLOT).find(x => COS_SLOT[x].includes(k)); return S && slot ? { id, s, k, slot, S, name: L2(S[k][0], S[k][1]) } : null; };

// the 30 steps: [kind, amount]
const TRACK = [['gold', 1], ['mats', 1], ['rare', 1], ['key', 1], ['cos', 't1'], ['gold', 2], ['charm', 1], ['rune', 1], ['mats', 2], ['cos', 'trail'],
  ['gold', 2], ['key', 1], ['echo', 1], ['rare', 2], ['legend', 1], ['gold', 3], ['mats', 2], ['gem', 1], ['key', 2], ['cos', 't2'],
  ['gold', 3], ['rune', 1], ['echo', 1], ['charm', 1], ['cos', 'dye'], ['gold', 4], ['key', 2], ['legend', 1], ['mats', 4], ['final', 1]];
const CAL = [['gold', 1], ['mats', 1], ['rune', 1], ['key', 1], ['echo', 1], ['rare', 2], ['legend', 1]];
const RWD = {
  gold: { i: 'two-coins', c: '#e8c860', name: a => `${DAY.gold(a).toLocaleString('en')} ${L2('gold', 'aur')}` },
  mats: { i: 'anvil', c: '#c8b8a0', name: () => L2('Crafting materials', 'Materiale de meșteșug') },
  key: { i: 'key', c: '#d070ff', name: a => a > 1 ? L2(`${a} Rift Keys`, `${a} chei de rift`) : L2('1 Rift Key', '1 cheie de rift') },
  rune: { i: 'rune-stone', c: '#ffb050', name: () => L2('A rune', 'O rună') },
  gem: { i: 'cut-diamond', c: '#7ae0ff', name: () => L2('A bright gem', 'O nestemată strălucitoare') },
  charm: { i: 'gem-pendant', c: '#8a9cff', name: () => L2('A charm', 'Un talisman') },
  echo: { i: 'stone-sphere', c: '#ff9a4a', name: () => L2('An Echo Stone', 'O piatră-ecou') },
  rare: { i: 'chest-armor', c: '#f0dc57', name: a => a > 1 ? L2(`${a} rare items`, `${a} iteme rare`) : L2('A rare item', 'Un item rar') },
  legend: { i: 'crowned-skull', c: '#d8a850', name: () => L2('A legendary or set item', 'Un item legendar sau de set') },
  cos: { i: 'laurel-crown', c: '#ffe0a0', name: a => cosInfo(DAY.season().id + '_' + a).name },
  final: { i: 'aura', c: '#ff8a3a', name: () => `${cosInfo(DAY.season().id + '_aura').name}, ${L2('the title', 'titlul')} „${cosInfo(DAY.season().id + '_t3').name}” ${L2('and an Ancient legendary', 'și un legendar Ancient')}` },
};
const COS_ICON = { title: 'laurel-crown', trail: 'footprint', dye: 'cape', aura: 'aura' };
const rwdIcon = ([k, a]) => k === 'cos' ? COS_ICON[cosInfo('embers_' + a).slot] : RWD[k].i;
const dayIcon = (k, col) => svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g color="${col}" fill="${col}">${DAY_GI[k] || ''}</g></svg>`);
DAY.gold = a => { const p = G.player, l = p ? p.level : 1; return Math.round(a * (150 + l * 120)); };

// ---------- account state ----------
DAY.fresh = () => ({ v: 1, d: null, w: null, bd: {}, bw: {}, cal: { n: 0, day: 0 }, tr: { s: 0, p: 0, c: {}, j: {} }, cos: {} });
// a clock that once ran ahead must not lock the player out: days in the future are forgotten
DAY.clean = o => { const f = DAY.fresh(); if (!o || typeof o !== 'object') return f; const s = { ...f, ...o }, lim = dayId();
  if (s.d && !(s.d.day <= lim && Array.isArray(s.d.ids) && s.d.ids.length === 3 && s.d.ids.every(k => Object.hasOwn(DAY_M, k)))) s.d = null; if (s.w && !(s.w.week <= weekId())) s.w = null;
  s.cal = { ...f.cal, ...s.cal }; if (s.cal.day > lim) s.cal.day = 0; s.tr = { ...f.tr, ...s.tr }; if (s.tr.s > DAY.sid()) s.tr = f.tr;
  for (const k of ['bd', 'bw']) { const b = {}; for (const id in s[k] || {}) if (+id <= lim) b[id] = s[k][id]; s[k] = b; } return s; };
const maxMap = (a, b) => { const o = { ...a }; for (const k in b) o[k] = Math.max(o[k] || 0, b[k]); return o; };
// two devices (or tabs): everything only grows, so the larger value is the newer one
DAY.merge = (a, b) => { a = DAY.clean(a); b = DAY.clean(b); const o = DAY.fresh();
  const newer = (x, y, k) => !x ? y : !y ? x : x[k] === y[k] ? null : x[k] > y[k] ? x : y;
  o.d = a.d || b.d ? newer(a.d, b.d, 'day') || (a.d.ids.join() === b.d.ids.join() ? { ...a.d, g: a.d.g.map((v, i) => Math.max(v, b.d.g[i] || 0)), z: maxMap(a.d.z || {}, b.d.z || {}) } : (a.d.rr || 0) >= (b.d.rr || 0) ? a.d : b.d) : null;
  o.w = a.w || b.w ? newer(a.w, b.w, 'week') || { ...a.w, g: Math.max(a.w.g, b.w.g) } : null;
  o.bd = maxMap(a.bd, b.bd); o.bw = maxMap(a.bw, b.bw); o.cos = maxMap(a.cos, b.cos);
  o.cal = { n: Math.max(a.cal.n, b.cal.n), day: Math.max(a.cal.day, b.cal.day) };
  o.tr = a.tr.s !== b.tr.s ? (a.tr.s > b.tr.s ? a.tr : b.tr) : { s: a.tr.s, p: Math.max(a.tr.p, b.tr.p), c: maxMap(a.tr.c, b.tr.c), j: maxMap(a.tr.j, b.tr.j) };
  return JSON.parse(JSON.stringify(o)); };
DAY.get = () => { if (!DAY.s || DAY.key !== ROSTER_KEY) { DAY.key = ROSTER_KEY; DAY.s = DAY.clean(rosterGet().ret); } return DAY.s; };
DAY.store = () => { const s = DAY.get(), r = rosterGet(); if (!DAY.dirty && r.ret) return; r.ret = DAY.s = DAY.merge(s, r.ret); rosterSet(r); DAY.dirty = false; };
saveGame = wrap(saveGame, function (orig, ...a) { try { if (DAY.on()) DAY.store(); } catch (e) { console.warn('daily save', e); } return orig(...a); });
rosterMerge = wrap(rosterMerge, function (orig, a, b) { const r = orig(a, b); if ((a && a.ret) || (b && b.ret)) r.ret = DAY.merge(a && a.ret, b && b.ret); return r; });
cloudAttach = wrap(cloudAttach, async function (orig, ref) { const r = await orig(ref);
  try { let ros = rosterGet(); const idle = x => !x || (!x.cal.n && !x.tr.p);
    // progress made while signed out moves into the account the first time it signs in on this device
    if (ROSTER_KEY !== ACCT.BASE && idle(ros.ret) && idle(DAY.key === ROSTER_KEY ? DAY.s : null)) { const g = JSON.parse(lsGet(ACCT.BASE) || 'null'); if (g && !idle(g.ret)) { ros.ret = DAY.clean(g.ret); rosterSet(ros); delete g.ret; lsSet(ACCT.BASE, JSON.stringify(g)); } }
    if (DAY.key === ROSTER_KEY && DAY.s) { DAY.s = DAY.merge(DAY.s, ros.ret); DAY.dirty = true; } else DAY.s = null; DAY.badge(); DAY.render(); } catch (e) { console.warn('daily cloud', e); }
  return r; });
DAY.on = () => !!G.player && !inTitle && !(typeof SRV !== 'undefined' && SRV.on);

// ---------- new day, new week, new season ----------
DAY.roll = () => { const s = DAY.get(), d = dayId(), w = weekId(), sid = DAY.sid(); let ch = false;
  if (!s.d || s.d.day !== d) { s.d = { day: d, ids: DAY.pickIds(d), g: [0, 0, 0], rr: 0, z: {} }; ch = true; }
  if (!s.w || s.w.week !== w) { s.w = { week: w, g: 0 }; ch = true; }
  for (const id in s.bd) if (s.bd[id] && +id < d - 14) delete s.bd[id]; for (const id in s.bw) if (s.bw[id] && +id < w - 4) delete s.bw[id];
  if (s.tr.s !== sid) { // steps reached but not opened are handed over before the new track starts
    if (s.tr.s) { const old = SEASONS[s.tr.s % SEASONS.length].id; let n = 0; for (let i = 0; i < DAY_STEPS; i++) if (s.tr.p >= (i + 1) * DAY_STEP && !s.tr.c[i]) { n++; DAY.grant(TRACK[i], old); } if (n) toast(L2(`The season is over. ${n} rewards you had not opened are yours.`, `Sezonul s-a încheiat. Ai primit cele ${n} recompense nedeschise.`), '#ffd76a'); }
    s.tr = { s: sid, p: 0, c: {}, j: {} }; ch = true; }
  if (ch) DAY.touch(); return ch; };
DAY.touch = () => { DAY.dirty = true; DAY.badge(); DAY.render(); };

// ---------- rewards ----------
DAY.give = it => { const p = G.player; if (!it) return; if (p.inv.autoAdd(it)) { UI.dirty = true; return; } if (p.stash.autoAdd(it)) { toast(L2('Your pack is full: the reward is in your stash.', 'Rucsacul e plin: recompensa e în cufărul personal.'), '#c9a463'); return; } spawnLoot(it, p.x, p.z, 0, 1); };
DAY.legend = (ancient) => { const p = G.player, lv = p.level + 1; let it = null; for (let i = 0; i < 12; i++) { const c = genGear(lv, 0, chance(0.35) ? 'set' : 'unique'); if (!it || c.rarity === 'unique' || c.rarity === 'set') it = c; if (it.rarity === 'unique' || it.rarity === 'set') break; } if (ancient && (it.rarity === 'unique' || it.rarity === 'set')) applyTier(it, 'ancient'); return it; };
DAY.grant = ([k, a], sea) => { const p = G.player, lv = p.level + 1; sea = sea || DAY.season().id; const cos = id => { DAY.get().cos[id] = 1; const I = cosInfo(id), W = p.cosm || (p.cosm = {}); if (!W[I.slot]) W[I.slot] = id; };
  if (k === 'gold') p.gold += DAY.gold(a);
  else if (k === 'mats') { const m = p.mats = p.mats || {}; m.scrap = (m.scrap || 0) + 10 * a; m.dust = (m.dust || 0) + 6 * a; m.ember = (m.ember || 0) + 2 * a; m.essence = (m.essence || 0) + Math.floor(a / 2); }
  else if (k === 'key') p.riftKeys = (p.riftKeys || 0) + a;
  else if (k === 'rune') { const L = RUNE_ORDER.filter(r => RUNES[r].lvl <= Math.max(6, lv + 2)); DAY.give(makeRune(pick(L.slice(-4)))); }
  else if (k === 'gem') DAY.give(makeShard(pick(Object.keys(SHARDS)), 3));
  else if (k === 'charm') DAY.give(makeCharm(null, lv));
  else if (k === 'echo') DAY.give(D3F.makeEcho());
  else if (k === 'rare') for (let i = 0; i < a; i++) DAY.give(genGear(lv, 0, 'rare'));
  else if (k === 'legend') DAY.give(DAY.legend());
  else if (k === 'cos') cos(sea + '_' + a);
  else if (k === 'final') { cos(sea + '_aura'); cos(sea + '_t3'); DAY.give(DAY.legend(true)); }
  UI.dirty = true; };
DAY.cheer = (msg, col = '#ffd76a') => { const p = G.player; toast(msg, col); try { AudioSys.play('quest'); FX.burst(p.x, 1.6, p.z, 0xffd060, 70, 5, { size: 0.4 }); } catch (e) { } };
DAY.points = n => { const s = DAY.get(), p = G.player; if (p && p.season) n = Math.round(n * 1.2); const a = Math.floor(s.tr.p / DAY_STEP); s.tr.p += n; const b = Math.min(DAY_STEPS, Math.floor(s.tr.p / DAY_STEP));
  if (b > a) toast(L2(`Season track: step ${b} reached. Open Daily for the reward.`, `Drumul de sezon: ai ajuns la treapta ${b}. Recompensa e în Zilnic.`), DAY.season().col); DAY.touch(); return n; };

// ---------- progress ----------
DAY.need = i => DAY_M[DAY.get().d.ids[i]].n;
DAY.doneAll = () => DAY.get().d.g.every((g, i) => g >= DAY.need(i));
DAY.set = (i, v) => { const s = DAY.get(), D = s.d, n = DAY.need(i), was = D.g[i]; if (was >= n || v <= was) return; D.g[i] = Math.min(n, v); DAY.dirty = true;
  if (D.g[i] >= n) { const M = DAY_M[D.ids[i]], g = DAY.gold(0.5); G.player.gold += g; const pts = DAY.points(DP.mission); DAY.cheer(L2(`Mission complete: ${M.en(n)}. +${g} gold, +${pts} season points.`, `Misiune îndeplinită: ${M.ro(n)}. +${g} aur, +${pts} puncte de sezon.`)); DAY.week('missions', 1);
    if (DAY.doneAll() && s.bd[D.day] === undefined) { s.bd[D.day] = 0; toast(L2('All three missions are done: the daily chest is waiting in Daily.', 'Toate cele trei misiuni sunt gata: cufărul zilnic te așteaptă în Zilnic.'), '#ffd76a'); }
    DAY.touch(); saveGame(); }
  else DAY.render(); };
DAY.bump = (k, v = 1, abs) => { const D = DAY.get().d; if (!D) return; D.ids.forEach((id, i) => { if (id === k) DAY.set(i, abs ? v : D.g[i] + v); }); };
DAY.week = (k, v) => { const s = DAY.get(), W = s.w; if (!W) return; const M = weekM(W.week); if (M.k !== k || W.g >= M.n) return; W.g = Math.min(M.n, W.g + v); DAY.dirty = true;
  if (W.g >= M.n) { s.bw[W.week] = 0; const pts = DAY.points(DP.week); DAY.cheer(L2(`Weekly mission complete: +${pts} season points. The great chest is waiting in Daily.`, `Misiunea săptămânii e gata: +${pts} puncte de sezon. Cufărul mare te așteaptă în Zilnic.`)); DAY.touch(); saveGame(); } };
killMonster = wrap(killMonster, function (orig, m, ...a) { const p = G.player, was = m && !m.dead, on = was && DAY.on(), q0 = on ? p.quests['daily#'] : 0, q1 = on ? p.quests['weekly#'] : 0;
  const prev = DAY.inKill; DAY.inKill = on; let r; try { r = orig(m, ...a); } finally { DAY.inKill = prev; }
  try { if (!on) return r; DAY.roll();
    if (p.quests['daily#'] !== q0) { const n = DAY.points(DP.rift); toast(L2(`Daily rift: +${n} season points.`, `Riftul zilnic: +${n} puncte de sezon.`), DAY.season().col); }
    if (p.quests['weekly#'] !== q1) { const n = DAY.points(DP.wrift); toast(L2(`Weekly rift: +${n} season points.`, `Riftul săptămânal: +${n} puncte de sezon.`), DAY.season().col); }
    if (m.thrall || !TALES.foe(m) || Math.hypot(m.x - p.x, m.z - p.z) > 45) return r; // a friend's kill far away is theirs
    const D = DAY.get().d, z = G.zone.id, big = m.boss || m.uber || m.mini || m.tag === 'guardian' || m.tag === 'nemesis';
    DAY.bump('kills'); DAY.week('kills', 1); if (zMood(z) === 'dungeon') DAY.bump('deep'); if (m.champ || m.unique || big) { DAY.bump('elites'); DAY.week('elites', 1); } if (big) { DAY.bump('named'); DAY.week('named', 1); }
    if (D.ids.includes('maps')) { D.z = D.z || {}; D.z[z] = Math.min(10, (D.z[z] || 0) + 1); DAY.bump('maps', Object.values(D.z).filter(v => v >= 10).length, true); }
    DAY.streak.push(G.time); while (DAY.streak.length && (G.time - DAY.streak[0] > 8 || DAY.streak[0] > G.time)) DAY.streak.shift(); DAY.bump('streak', DAY.streak.length, true);
  } catch (e) { console.warn('daily kill', e); }
  return r; });
useObject = wrap(useObject, function (orig, o, ...a) { const was = o && !o.used && (o.k === 'chest' || o.k === 'shrine'), r = orig(o, ...a); try { if (was && o.used && DAY.on()) DAY.bump(o.k === 'chest' ? 'chests' : 'shrines'); } catch (e) { console.warn('daily use', e); } return r; });
pickupLoot = wrap(pickupLoot, function (orig, L, ...a) { const g = L && L.gold, r = orig(L, ...a); try { if (g && DAY.on()) DAY.bump('gold'); } catch (e) { console.warn('daily gold', e); } return r; });
bountyAction = wrap(bountyAction, function (orig, U, act, ...a) { const p = G.player, n = p.bountiesDone || 0, r = orig(U, act, ...a); try { if ((p.bountiesDone || 0) > n && DAY.on()) DAY.bump('bounty'); } catch (e) { console.warn('daily bounty', e); } return r; });
// a season journey step gives track points once per season, whichever hero does it
updateSeason = wrap(updateSeason, function (orig, dt) { const p = G.player, b = p && p.season ? Object.keys(p.sj || {}) : null, r = orig(dt);
  try { if (b && p.sj && DAY.on()) { const now = Object.keys(p.sj); if (now.length > b.length) { const s = DAY.get(); for (const k of now) if (!b.includes(k) && !s.tr.j[k]) { s.tr.j[k] = 1; DAY.points(DP.journey); } } } } catch (e) { console.warn('daily journey', e); } return r; });

// ---------- rested bonus ----------
savePlayer = wrap(savePlayer, function (orig, p, ...a) { const o = orig(p, ...a); o.rest = p.rest || 0; o.cosm = p.cosm || {}; return o; });
DAY.levelXP = p => p.level < 30 ? xpNeed(p.level) : paragonNeed(p.paragon || 0);
DAY.rest = ms => { const p = G.player, h = ms / 3.6e6; if (!p || !(h >= REST_MIN_H)) return; const was = p.rest || 0; p.rest = Math.min(1, was + h * REST_RATE);
  if (p.rest > was) later(3.4, () => toast(L2(`Rested: your kills give double experience for the next ${Math.round(p.rest * 100)}% of a level.`, `Odihnit: monștrii uciși dau experiență dublă pentru următorii ${Math.round(p.rest * 100)}% dintr-un nivel.`), '#8ac8ff')); DAY.render(); };
gainXP = wrap(gainXP, function (orig, v, ...a) { const p = G.player; if (DAY.inKill && p.rest > 0 && v > 0) { const need = DAY.levelXP(p), ex = Math.min(v, p.rest * need); p.rest = Math.max(0, p.rest - ex / need); if (p.rest * need < 1) { p.rest = 0; toast(L2('The rested bonus is used up. It fills again while you are away.', 'Bonusul de odihnă s-a terminat. Se umple din nou cât ești plecat.'), '#8ac8ff'); } v += Math.round(ex); } return orig(v, ...a); });
loadGame = wrap(loadGame, function (orig, d, ...a) { const r = orig(d, ...a); try { if (DAY.on()) { DAY.rest(Date.now() - (d.t || Date.now())); DAY.hello(); } } catch (e) { console.warn('daily load', e); } return r; });
// on a phone the page often stays open for days: time in the background counts as time away
document.addEventListener('visibilitychange', () => { try { if (document.hidden) DAY.awayAt = Date.now(); else if (DAY.awayAt) { const ms = Date.now() - DAY.awayAt; DAY.awayAt = 0; if (DAY.on()) { DAY.rest(ms); if (DAY.roll()) DAY.hello(); } } } catch (e) { console.warn('daily away', e); } });
BUFFBAR.list = wrap(BUFFBAR.list, function (orig, p, ...a) { const L = orig.call(this, p, ...a); if (p.rest > 0) L.push({ key: 'rested', icon: DAY.restIcon || (DAY.restIcon = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0a1626"/><g color="#8ac8ff" fill="#8ac8ff" transform="translate(56 56) scale(.78)">${DAY_GI.campfire}</g></svg>`)), until: G.time + 99, name: L2(`Rested: double experience for ${Math.ceil(p.rest * 100)}% of a level`, `Odihnit: experiență dublă pentru ${Math.ceil(p.rest * 100)}% dintr-un nivel`), noTime: true, hp: '×2' }); return L; });

// ---------- claims ----------
DAY.calReady = () => DAY.get().cal.day < dayId();
DAY.boxes = k => Object.keys(DAY.get()[k]).filter(id => !DAY.get()[k][id]);
DAY.ready = () => { const s = DAY.get(), out = []; for (let i = 0; i < DAY_STEPS; i++) if (s.tr.p >= (i + 1) * DAY_STEP && !s.tr.c[i]) out.push(i); return out; };
DAY.count = () => (DAY.calReady() ? 1 : 0) + DAY.boxes('bd').length + DAY.boxes('bw').length + DAY.ready().length;
DAY.alive = () => { if (G.player.dead) { toast(L2('Rise first, then open your rewards.', 'Ridică-te întâi, apoi deschide recompensele.'), '#d2423a'); return false; } return true; };
DAY.claimCal = () => { const s = DAY.get(); if (!DAY.calReady() || !DAY.alive()) return; const R = CAL[s.cal.n % 7]; s.cal.n++; s.cal.day = dayId(); DAY.grant(R); const pts = DAY.points(DP.cal); DAY.cheer(L2(`Gift of the day: ${RWD[R[0]].name(R[1])}. +${pts} season points.`, `Darul zilei: ${RWD[R[0]].name(R[1])}. +${pts} puncte de sezon.`)); DAY.touch(); saveGame(); };
DAY.claimBox = k => { const s = DAY.get(), L = DAY.boxes(k); if (!L.length || !DAY.alive()) return; for (const id of L) { s[k][id] = 1;
    if (k === 'bd') { DAY.grant(['gold', 1]); DAY.grant(['mats', 1]); DAY.grant(chance(0.2) ? ['legend', 1] : ['rare', 1]); DAY.points(DP.box); } else { DAY.grant(['gold', 4]); DAY.grant(['key', 2]); DAY.grant(['mats', 2]); DAY.grant(['echo', 1]); DAY.grant(['legend', 1]); } }
  try { AudioSys.play('chest'); } catch (e) { } DAY.cheer(k === 'bd' ? L2('The daily chest is open: gold, materials and an item are in your pack.', 'Ai deschis cufărul zilnic: aur, materiale și un item sunt în rucsac.') : L2('The great chest is open: a legendary or set item, an Echo Stone, 2 Rift Keys, gold and materials.', 'Ai deschis cufărul mare: un item legendar sau de set, o piatră-ecou, 2 chei de rift, aur și materiale.')); DAY.touch(); saveGame(); };
DAY.claimSteps = only => { const s = DAY.get(), L = DAY.ready().filter(i => only === undefined || i === only); if (!L.length || !DAY.alive()) return; for (const i of L) { s.tr.c[i] = 1; DAY.grant(TRACK[i]); }
  DAY.cheer(L.length === 1 ? L2(`Step ${L[0] + 1}: ${RWD[TRACK[L[0]][0]].name(TRACK[L[0]][1])}.`, `Treapta ${L[0] + 1}: ${RWD[TRACK[L[0]][0]].name(TRACK[L[0]][1])}.`) : L2(`${L.length} season rewards are yours.`, `Ai primit ${L.length} recompense de sezon.`), DAY.season().col); DAY.touch(); saveGame(); };
DAY.swap = i => { const D = DAY.get().d; if (D.rr || D.g[i] >= DAY.need(i)) return; const P = DAY_POOL[i]; D.ids[i] = P[(P.indexOf(D.ids[i]) + 1) % P.length]; D.g[i] = 0; D.rr = 1; if (D.ids[i] === 'maps') D.z = {}; DAY.touch(); saveGame(); };

// ---------- the window ----------
DAY.open = () => { if (!DAY.on()) return; DAY.roll(); let el = DAY.el; if (!el) { el = DAY.el = document.createElement('div'); el.id = 'pDaily'; el.className = 'party-modal'; el.hidden = true; $('#app').appendChild(el); /* inside #app, so it turns with the game on an upright phone */ ['mousedown', 'touchstart', 'pointerdown'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true })); el.addEventListener('click', DAY.click); }
  for (const id of ['#pParty', '#pWorld']) { const o = $(id); if (o) o.hidden = true; } UI.closeAll(); el.hidden = false; DAY.sig = ''; DAY.render(); el.scrollTop = 0; };
DAY.close = () => { if (DAY.el) DAY.el.hidden = true; };
DAY.click = e => { e.stopPropagation(); const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; const [a, v] = b.dataset.d.split(':'); if (a !== 'x') AudioSys.play('click');
  if (a === 'x') DAY.close(); else if (a === 'tab') { DAY.tab = v; DAY.sig = ''; DAY.render(); DAY.el.scrollTop = 0; } else if (a === 'cal') DAY.claimCal(); else if (a === 'box') DAY.claimBox(v); else if (a === 'swap') DAY.swap(+v); else if (a === 'all') DAY.claimSteps();
  else if (a === 'step') { DAY.sel = +v; DAY.sig = ''; if (DAY.ready().includes(+v)) DAY.claimSteps(+v); else DAY.render(); }
  else if (a === 'wear') { const p = G.player, [slot, id] = v.split('='), W = p.cosm || (p.cosm = {}); W[slot] = id || null; DAY.sig = ''; DAY.render(); saveGame(); } };
const dhm = ms => { const m = Math.floor(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24; return d ? L2(`${d}d ${h}h`, `${d}z ${h}h`) : h ? `${h}h ${m % 60}m` : `${m % 60}m`; };
const dico = (k, c) => `<i class="dico" style="background-image:url('${dayIcon(k, c)}')"></i>`;
const dbar = (g, n) => `<div class="dbar"><b style="width:${Math.min(100, g / n * 100)}%"></b></div>`;
DAY.today = () => { const s = DAY.get(), p = G.player, D = s.d, W = s.w, M = weekM(W.week), R = DAY.calReady(), at = s.cal.n % 7, base = R || at ? s.cal.n - at : s.cal.n - 7, wn = DAY.boxes('bw').length, dn = DAY.boxes('bd').length;
  let h = `<h3>${L2('Gift of the day', 'Darul zilei')}</h3><div class="dcal">` + CAL.map((r, i) => { const got = base + i < s.cal.n, now = R && i === at; return `<button class="dcell${got ? ' got' : ''}${now ? ' now' : ''}" data-d="cal:${i}"${now ? '' : ' disabled'} title="${esc(RWD[r[0]].name(r[1]))}"><span>${L2('Day', 'Ziua')} ${i + 1}</span>${dico(rwdIcon(r), got ? '#6a6054' : RWD[r[0]].c)}<em>${got ? '✓' : esc(RWD[r[0]].name(r[1]))}</em></button>`; }).join('') + `</div>`
    + `<div class="dsub">${R ? L2('Tap the lit gift to take it.', 'Apasă darul luminat ca să-l iei.') : L2('Taken for today. Come back tomorrow for the next one.', 'L-ai luat pe cel de azi. Mâine te așteaptă următorul.')} ${L2('A missed day does not reset the calendar.', 'O zi ratată nu resetează calendarul.')}</div>`;
  h += `<h3>${L2('Daily missions', 'Misiuni zilnice')} <small>${L2('new in', 'altele în')} ${dhm(864e5 - Date.now() % 864e5)}</small></h3>` + D.ids.map((id, i) => { const X = DAY_M[id], ok = D.g[i] >= X.n; return `<div class="dmis${ok ? ' ok' : ''}">${dico(X.i, ok ? '#7ac060' : '#d8b878')}<div><b>${esc(L2(X.en(X.n), X.ro(X.n)))}</b>${dbar(D.g[i], X.n)}</div><span class="dn">${ok ? '✓' : D.g[i] + '/' + X.n}</span>${!ok && !D.rr ? `<button class="dswap" data-d="swap:${i}" title="${L2('Swap this mission (once a day)', 'Schimbă misiunea (o dată pe zi)')}" aria-label="${L2('Swap', 'Schimbă')}">${dico('cycle', '#cbb48a')}</button>` : ''}</div>`; }).join('');
  h += `<div class="dsub">${L2(`Each gives gold and ${DP.mission} season points.`, `Fiecare dă aur și ${DP.mission} de puncte de sezon.`)}${D.rr ? '' : ' ' + L2('You can swap one a day.', 'Poți schimba una pe zi.')}</div><button class="btn dwide${dn ? ' lit' : ''}" data-d="box:bd"${dn ? '' : ' disabled'}>${dn ? L2('Open the daily chest', 'Deschide cufărul zilnic') : s.bd[D.day] ? L2('Daily chest opened ✓', 'Cufărul zilnic e deschis ✓') : L2('Daily chest: finish all three', 'Cufărul zilnic: termină-le pe toate trei')}</button>`;
  h += `<h3>${L2('Weekly mission', 'Misiunea săptămânii')} <small>${L2('new in', 'alta în')} ${dhm(((weekId() + 1) * 7 - 3) * 864e5 - Date.now())}</small></h3><div class="dmis${W.g >= M.n ? ' ok' : ''}">${dico(M.i, W.g >= M.n ? '#7ac060' : '#d070ff')}<div><b>${esc(L2(M.en(M.n), M.ro(M.n)))}</b>${dbar(W.g, M.n)}</div><span class="dn">${W.g >= M.n ? '✓' : W.g + '/' + M.n}</span></div>`
    + `<button class="btn dwide${wn ? ' lit' : ''}" data-d="box:bw"${wn ? '' : ' disabled'}>${wn ? L2('Open the great chest', 'Deschide cufărul mare') : s.bw[W.week] ? L2('Great chest opened ✓', 'Cufărul mare e deschis ✓') : L2('Great chest: a guaranteed legendary or set item', 'Cufărul mare: item legendar sau de set garantat')}</button>`;
  const rp = Math.round((p.rest || 0) * 100);
  h += `<h3>${L2('Rested bonus', 'Bonus de odihnă')}</h3><div class="dmis">${dico('campfire', '#8ac8ff')}<div><b>${rp ? L2(`Double experience for ${rp}% of a level`, `Experiență dublă pentru ${rp}% dintr-un nivel`) : L2('Used up for now', 'Consumat deocamdată')}</b><div class="dbar rest"><b style="width:${rp}%"></b></div></div></div><div class="dsub">${L2('It fills while this hero is away: 5% of a level an hour, full after 20 hours.', 'Se umple cât eroul acesta e plecat: 5% dintr-un nivel pe oră, plin după 20 de ore.')}</div>`;
  return h; };
DAY.track = () => { const s = DAY.get(), S = DAY.season(), n = Math.min(DAY_STEPS, Math.floor(s.tr.p / DAY_STEP)), rd = DAY.ready(), sel = DAY.sel ?? Math.min(DAY_STEPS - 1, rd.length ? rd[0] : n), nm = L2(S.name, { embers: 'Sezonul Jarului', tides: 'Sezonul Mareelor', thorns: 'Sezonul Spinilor' }[S.id]);
  return `<div class="dsea" style="--sc:${S.col}"><b>${esc(nm)}</b><span>${L2('Step', 'Treapta')} ${n}/${DAY_STEPS} · ${n < DAY_STEPS ? `${s.tr.p % DAY_STEP}/${DAY_STEP} ${L2('points', 'puncte')}` : L2('complete', 'terminat')} · ${L2('ends in', 'se termină în')} ${dhm(DAY.endsIn())}</span>${dbar(n < DAY_STEPS ? s.tr.p % DAY_STEP : 1, n < DAY_STEPS ? DAY_STEP : 1)}</div>`
    + `<div class="dtrk">` + TRACK.map((r, i) => { const got = s.tr.c[i], can = rd.includes(i); return `<button class="dcell${got ? ' got' : ''}${can ? ' now' : ''}${i < n ? '' : ' lock'}${['cos', 'final'].includes(r[0]) ? ' cosm' : ''}${i === sel ? ' sel' : ''}" data-d="step:${i}" aria-label="${esc(RWD[r[0]].name(r[1]))}"><span>${i + 1}</span>${dico(rwdIcon(r), got ? '#6a6054' : r[0] === 'cos' || r[0] === 'final' ? S.col : RWD[r[0]].c)}${got ? '<em>✓</em>' : ''}</button>`; }).join('') + `</div>`
    + `<div class="dsel">${L2('Step', 'Treapta')} ${sel + 1}: <b>${esc(RWD[TRACK[sel][0]].name(TRACK[sel][1]))}</b></div>` + (rd.length ? `<button class="btn dwide lit" data-d="all">${L2(`Take all rewards (${rd.length})`, `Ia toate recompensele (${rd.length})`)}</button>` : '')
    + `<div class="dsub">${L2(`Points come from missions (${DP.mission}), the daily chest (${DP.box}), the gift of the day (${DP.cal}), the weekly mission (${DP.week}), the daily rift (${DP.rift}) and the weekly rift (${DP.wrift}). All your heroes share this track. Seasonal heroes earn 20% more, and each journey step gives ${DP.journey}.`, `Punctele vin din misiuni (${DP.mission}), cufărul zilnic (${DP.box}), darul zilei (${DP.cal}), misiunea săptămânii (${DP.week}), riftul zilnic (${DP.rift}) și riftul săptămânal (${DP.wrift}). Toți eroii tăi au același drum. Eroii de sezon primesc cu 20% mai mult, iar fiecare pas din călătoria sezonului dă ${DP.journey}.`)}</div>`; };
DAY.looks = () => { const s = DAY.get(), W = G.player.cosm || {}, SL = { title: L2('Title', 'Titlu'), trail: L2('Footsteps', 'Pași'), dye: L2('Armour look', 'Aspect de armură'), aura: L2('Circle', 'Cerc') };
  return Object.entries(COS_SLOT).map(([slot, ks]) => { const own = Object.keys(SEASON_COS).flatMap(x => ks.map(k => x + '_' + k)).filter(id => s.cos[id]), nx = ks.map(k => TRACK.findIndex(r => r[1] === k || (r[0] === 'final' && (k === 'aura' || k === 't3')))).map(i => i + 1).join(', ');
    return `<h3>${SL[slot]}</h3><div class="dwear"><button class="btn${W[slot] ? '' : ' on'}" data-d="wear:${slot}=">${L2('None', 'Fără')}</button>` + own.map(id => `<button class="btn${W[slot] === id ? ' on' : ''}" data-d="wear:${slot}=${id}" style="color:${SEASONS.find(x => x.id === cosInfo(id).s).col}">${esc(cosInfo(id).name)}</button>`).join('') + `</div>${own.length < ks.length ? `<div class="dsub">${L2('On the season track, step', 'Pe drumul de sezon, treapta')} ${nx}.</div>` : ''}`; }).join('')
    + `<div class="dsub">${L2('Other players see what you wear. Everything you earn stays yours after the season ends.', 'Ceilalți jucători văd ce porți. Tot ce câștigi rămâne al tău și după sezon.')}</div>`; };
DAY.render = () => { const el = DAY.el; if (!el || el.hidden || !DAY.on()) return; const s = DAY.get(), p = G.player; if (!s.d || !s.w) return;
  const sig = [DAY.tab, DAY.sel, JSON.stringify(s), Math.round((p.rest || 0) * 100), JSON.stringify(p.cosm || {}), LANG.cur, p.level, Math.floor(Date.now() / 6e4)].join('|'); if (sig === DAY.sig) return; DAY.sig = sig;
  const n1 = (DAY.calReady() ? 1 : 0) + DAY.boxes('bd').length + DAY.boxes('bw').length, n2 = DAY.ready().length, tb = (k, t, n) => `<button class="btn${DAY.tab === k ? ' on' : ''}" data-d="tab:${k}">${t}${n ? ` <u>${n}</u>` : ''}</button>`, y = el.scrollTop;
  el.innerHTML = `<div class="dtop"><button class="x" data-d="x" aria-label="${L2('Close', 'Închide')}">×</button></div><h2>${L2('Daily', 'Zilnic')}</h2><div class="dtabs">${tb('today', L2('Today', 'Astăzi'), n1)}${tb('track', L2('Season track', 'Drum de sezon'), n2)}${tb('looks', L2('Looks', 'Aspecte'), 0)}</div><div class="dbody">${DAY[DAY.tab]()}</div>`; el.scrollTop = y; };
addEventListener('keydown', e => { if (inTitle || !G.player || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return; const op = DAY.el && !DAY.el.hidden; if (e.key === 'Escape' && op) { DAY.close(); e.stopImmediatePropagation(); } else if ((e.key === 'j' || e.key === 'J') && !e.repeat && !e.ctrlKey && !e.metaKey && (op || !G.paused)) { if (op) DAY.close(); else DAY.open(); } }, true);
// a tap on the world closes it, like the other windows
const dayOutside = e => { if (!DAY.el || DAY.el.hidden || !renderer || e.target !== renderer.domElement) return; if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); DAY.close(); };
addEventListener('touchstart', dayOutside, { capture: true, passive: false }); addEventListener('mousedown', dayOutside, { capture: true });
showTitle = wrap(showTitle, function (orig, ...a) { DAY.close(); return orig(...a); });

// top bar button with the number of waiting rewards
UI_ICONS.present = DAY_GI.present;
{ const tb = $('#topbar'), first = $('#bWorld') || tb.querySelector('.tb'); const b = document.createElement('button'); b.id = 'bDailyWin'; b.className = 'tb'; b.innerHTML = '<span class="dlab"></span><span class="wbadge" hidden></span>'; b.onclick = e => { e.stopPropagation(); AudioSys.init(); AudioSys.play('click'); DAY.open(); }; tb.insertBefore(b, first); }
DAY.badge = () => { const b = $('#bDailyWin'); if (!b || !DAY.on()) return; const l = b.querySelector('.dlab'), t = L2('Daily', 'Zilnic'); if (l.textContent !== t) { l.textContent = t; b.title = L2('Daily missions, gifts and season track (J)', 'Misiuni zilnice, daruri și drum de sezon (J)'); } const n = DAY.get().d ? DAY.count() : 0, g = b.querySelector('.wbadge'); if (g.textContent !== String(n)) g.textContent = n; g.hidden = !n; b.classList.toggle('lit', n > 0); };
DAY.hello = () => { DAY.roll(); DAY.badge(); if (DAY.calReady() && !(G.player.tut >= 0)) later(1.8, () => { if (DAY.calReady()) toast(L2('The gift of the day is waiting: tap Daily at the top.', 'Te așteaptă darul zilei: apasă Zilnic, sus.'), '#ffd76a'); }); };
simStep = wrap(simStep, function (orig, dt, ...a) { const r = orig(dt, ...a); try { if (DAY.on()) { COSM.tick(dt); if ((DAY.t -= dt) <= 0) { DAY.t = 1; DAY.roll(); DAY.badge(); DAY.render(); } } } catch (e) { if (!DAY.err) { DAY.err = 1; console.warn('daily', e); } } return r; });

// ---------- season cosmetics on heroes (mine and other players') ----------
const COSM = { t: 0,
  wear(o) { const out = {}; for (const slot in COS_SLOT) { const I = cosInfo(o && o[slot]); if (I && I.slot === slot) out[slot] = I; } return out; },
  // armour look: the hero's own materials are cloned, tinted and given a faint glow; taking it off puts the old ones back
  dye(root, I) { const key = I ? I.id : ''; root.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const u = o.userData; if (u._dk === key && (!key || o.material === u._dm)) return;
      if (u._d0 && o.material === u._dm) { o.material = u._d0; u._dm.dispose(); } u._d0 = u._dm = null; u._dk = key; if (!key || !o.material.isMeshStandardMaterial) return;
      const m0 = o.material, m = m0.clone(); m.onBeforeCompile = m0.onBeforeCompile; m.customProgramCacheKey = m0.customProgramCacheKey; m.color.multiply(new THREE.Color(I.S.tint)); m.emissive.set(I.S.hex); m.emissiveMap = m0.map || null; m.emissiveIntensity = m0.map ? 0.55 : 0.12; u._d0 = m0; u._dm = m; o.material = m; }); },
  circle(root, I) { let g = root.userData._aur; const key = I ? I.id : ''; if (g && g.userData.key !== key) { root.remove(g); g.traverse(o => { if (o.material) o.material.dispose(); }); g = root.userData._aur = null; } if (!key || g) return g;
    g = new THREE.Group(); g.userData.key = key; const mt = (t, c, op) => new THREE.MeshBasicMaterial({ map: t, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }), pl = this.pl || (this.pl = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
    const a = new THREE.Mesh(pl, mt(AURA.tex({ embers: 'magic_05', tides: 'circle_05', thorns: 'magic_02' }[I.s]) || TEX.ring, I.S.hex, 0.75)); a.scale.setScalar(2.9); a.position.y = 0.07; const b = new THREE.Mesh(pl, mt(TEX.ring, I.S.soft, 0.4)); b.scale.setScalar(2.2); b.position.y = 0.08; g.add(a, b); g.userData.r = [a, b];
    g.userData.m = []; for (let i = 0; i < 3; i++) g.userData.m.push(glowSprite(new THREE.Color(I.S.soft), 0.34, g, 1)); root.add(g); root.userData._aur = g; return g; },
  hero(e, root, W, dt, slow) { if (!root) return; if (slow) { this.dye(root, W.dye); this.circle(root, W.aura); }
    const g = root.userData._aur; if (g) { const t = G.time; g.visible = !e.dead && !e.d; g.userData.r[0].rotation.y = t * 0.5; g.userData.r[1].rotation.y = -t * 0.8; g.userData.m.forEach((m, i) => { const a = t * 1.3 + i * TAU / 3; m.position.set(Math.cos(a) * 1.05, 0.7 + 0.35 * Math.sin(t * 1.7 + i * 2), Math.sin(a) * 1.05); }); }
    if (W.trail) { const lx = e._tlx ?? e.x, lz = e._tlz ?? e.z, d = Math.hypot(e.x - lx, e.z - lz); if (d > 0.35) { e._tlx = e.x; e._tlz = e.z; if (d < 3) for (let i = 0; i < 3; i++) FX.add.emit(e.x + rnd(-0.22, 0.22), 0.12, e.z + rnd(-0.22, 0.22), rnd(-0.2, 0.2), rnd(0.25, 0.9), rnd(-0.2, 0.2), i ? W.trail.S.hex : W.trail.S.soft, rnd(0.16, 0.34), rnd(0.6, 1.1)); } else if (e._tlx === undefined) { e._tlx = e.x; e._tlz = e.z; } } },
  tick(dt) { const slow = (this.t -= dt) <= 0; if (slow) this.t = 0.5; const p = G.player; if (p.mesh) this.hero(p, p.mesh, this.wear(p.cosm), dt, slow);
    for (const M of [NET.on() ? NET.ghosts : null, NET.on() && NET.host() ? new Map([...NET.peers].map(([k, P]) => [k, P.g])) : null, ONL.on ? ONL.ghosts : null]) if (M) for (const g of M.values()) if (g && g.mesh && g.cos) this.hero(g, g.mesh, g.cos, dt, slow); },
};
// the ids travel in every hero's state message, as the shared buffs do; only known ids are used
netAnimOut = wrap(netAnimOut, function (orig, A) { const r = orig(A); try { const p = G.player; if (p && A === p.anim && p.cosm) { const c = Object.keys(COS_SLOT).map(k => p.cosm[k] || '').join('|'); if (c !== '|||') r.cs = c; } } catch (e) { } return r; });
worldPos = wrap(worldPos, function (orig, o) { const r = orig(o); if (o.cs) r.cs = o.cs; return r; });
netGhostState = wrap(netGhostState, function (orig, g, h) { const r = orig(g, h); try { if (g && h && 'a' in h && g.cs !== (h.cs || '')) { g.cs = h.cs || ''; const v = String(g.cs).slice(0, 120).split('|'); g.cos = COSM.wear(Object.fromEntries(Object.keys(COS_SLOT).map((k, i) => [k, v[i]]))); g.lk = ''; } } catch (e) { } return r; });
netGhostLabel = wrap(netGhostLabel, function (orig, g) { const was = g.lk; orig(g); const T = g.cos && g.cos.title; if (g.lk === was || !T) return; const c = g.cv.getContext('2d'); c.font = 'italic bold 13px Georgia, serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(T.name, 128, 61); c.fillStyle = SEASONS.find(s => s.id === T.s).col; c.fillText(T.name, 128, 61); g.tex.needsUpdate = true; });
UI.renderChar = wrap(UI.renderChar, function (orig, ...a) { const r = orig.apply(this, a); try { const T = cosInfo(G.player.cosm && G.player.cosm.title), h = $('#pChar h2'); if (T && h) h.insertAdjacentHTML('afterend', `<div style="text-align:center;font-style:italic;margin:-6px 0 8px;color:${SEASONS.find(s => s.id === T.s).col}">${esc(T.name)}</div>`); } catch (e) { } return r; });
renderLobby = wrap(renderLobby, function (orig, ...a) { const r = orig(...a); try { const L = rosterList(); document.querySelectorAll('#lobby .lrow').forEach(row => { const h = L.find(x => x.id === row.dataset.id), T = h && cosInfo(h.d.player.cosm && h.d.player.cosm.title), b = row.querySelector('.ltx b'); if (T && b) { const i = document.createElement('i'); i.style.cssText = `font-size:13px;font-weight:400;margin-left:6px;color:${SEASONS.find(s => s.id === T.s).col}`; i.textContent = T.name; b.appendChild(i); } }); } catch (e) { } return r; });

{ const st = document.createElement('style'); st.textContent = `#bDailyWin{position:relative}#bDailyWin::before{-webkit-mask-image:${iconMask('present')};mask-image:${iconMask('present')}}
#bDailyWin .wbadge{position:absolute;top:-4px;right:-4px;min-width:16px;height:16px;border-radius:8px;background:#c0302a;color:#fff;font:bold 11px sans-serif;line-height:16px;text-align:center;padding:0 3px}#bDailyWin .wbadge[hidden]{display:none}#bDailyWin.lit{color:#ffd76a}
body.touch #topbar{gap:3px}body.touch .tb{min-width:44px;padding:5px 3px 4px}body.touch #monbar{width:max(220px,min(440px,calc(var(--W)*100 - 488px)))}
#pDaily{width:min(660px,calc(var(--W)*96))!important;max-height:calc(var(--H)*96)!important;box-sizing:border-box;overscroll-behavior:contain}#pDaily[hidden]{display:none}
#pDaily h3{margin:14px 0 6px;font:600 16px Cinzel,serif;color:#e2c48c;letter-spacing:.04em}#pDaily h3 small{font:14px 'Alegreya Sans',sans-serif;color:#a89a86;letter-spacing:0;margin-left:6px}
#pDaily .dtop{position:sticky;top:0;height:0;z-index:4}#pDaily .dtop .x{position:absolute;right:-6px;top:-8px;width:44px;height:44px;line-height:42px}body.short #pDaily{padding-top:6px}body.short #pDaily h2{display:none}body.short #pDaily .dtabs{padding-right:44px}body.short #pDaily h3{margin-top:8px}body.short #pDaily .dcal .dcell{min-height:84px;gap:2px}body.short #pDaily .dsea{margin-top:6px}
#pDaily .dtabs{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}#pDaily .dtabs .btn{min-height:44px;padding:0 14px;font-size:15px}#pDaily u{text-decoration:none;display:inline-block;min-width:18px;border-radius:9px;background:#c0302a;color:#fff;font:bold 12px/18px sans-serif;margin-left:4px}
#pDaily .dico{display:block;width:30px;height:30px;background:center/contain no-repeat;flex:0 0 auto}
#pDaily .dcal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}#pDaily .dtrk{display:grid;grid-template-columns:repeat(10,1fr);gap:6px;margin-top:10px}
#pDaily .dcell{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;min-height:52px;padding:5px 3px;border:0;background:linear-gradient(#1a1513,#090707);box-shadow:0 0 0 1px #000,inset 0 0 0 1px #3b332b;color:#cbbfa8;font:13px/1.15 'Alegreya Sans',sans-serif;cursor:pointer}
#pDaily .dcal .dcell{justify-content:flex-start;min-height:92px}#pDaily .dcell span{color:#a89a86;font-size:13px}#pDaily .dcell em{font-style:normal;overflow-wrap:anywhere;hyphens:auto}#pDaily .dcell:disabled{cursor:default}
#pDaily .dtrk .dcell em{position:absolute;right:3px;top:2px;color:#7ac060;font-weight:700}#pDaily .dtrk .dico{width:26px;height:26px}
#pDaily .dcell.got{background:#0a0808;color:#7ac060}#pDaily .dcell.lock .dico{opacity:.62}#pDaily .dcell.cosm{box-shadow:0 0 0 1px #000,inset 0 0 0 1px #8a6a34}#pDaily .dcell.sel{outline:1px solid #cbb48a}
#pDaily .dcell.now{background:linear-gradient(#5a2410,#1c0a05);box-shadow:0 0 0 1px #000,inset 0 0 0 2px #e0a850,0 0 12px rgba(230,150,50,.45);color:#ffe9bd}#pDaily .dcell.now span{color:#ffd890}
#pDaily .dsub{font-size:14px;line-height:1.35;color:#a89a86;margin:6px 0}#pDaily .dsel{margin:10px 0 4px;text-align:center;font-size:16px;color:#cbbfa8}#pDaily .dsel b{color:#ffe0a0}
#pDaily .dmis{display:flex;align-items:center;gap:10px;padding:7px 9px;margin-bottom:5px;background:rgba(0,0,0,.35);box-shadow:inset 0 0 0 1px rgba(255,230,190,.08)}#pDaily .dmis>div{flex:1;min-width:0}#pDaily .dmis b{font-weight:500;font-size:16px}#pDaily .dmis.ok b{color:#a8c898}
#pDaily .dn{min-width:52px;text-align:right;font-size:15px;color:#e2c48c;font-variant-numeric:tabular-nums}#pDaily .dbar{height:6px;margin-top:5px;background:#080404;box-shadow:0 0 0 1px #000,0 0 0 2px #2f2924}#pDaily .dbar b{display:block;height:100%;background:linear-gradient(#ffdf9a,#a8621c)}#pDaily .dmis.ok .dbar b{background:linear-gradient(#a8dc8a,#3f7a2a)}#pDaily .dbar.rest b{background:linear-gradient(#a8dcff,#2a6ab0)}
#pDaily .dswap{width:44px;height:44px;flex:0 0 44px;display:flex;align-items:center;justify-content:center;border:0;background:none;cursor:pointer}#pDaily .dswap .dico{width:22px;height:22px}
#pDaily .dwide{display:block;width:100%;margin-top:6px;min-height:46px}#pDaily .dwide.lit{border-image-source:var(--g-btnr);color:#ffe3b4}
#pDaily .dsea{margin-top:12px;text-align:center}#pDaily .dsea>b{display:block;font:700 19px Cinzel,serif;color:var(--sc)}#pDaily .dsea span{font-size:15px;color:#cbbfa8}#pDaily .dwear{display:flex;flex-wrap:wrap;gap:6px}#pDaily .dwear .btn{min-height:44px;font-size:15px;padding:0 14px}
@media (max-width:560px){html:not(.rot) #pDaily .dcal{grid-template-columns:repeat(4,1fr)}html:not(.rot) #pDaily .dtrk{grid-template-columns:repeat(6,1fr)}}`; document.head.appendChild(st); }
UI.renderHelp = wrap(UI.renderHelp, function (orig, ...a) { const r = orig.apply(this, a); try { const h = $('#pHelp'); if (h && !h.querySelector('.dhelp')) h.insertAdjacentHTML('beforeend', `<div class="dhelp" style="margin-top:8px"><b>${L2('Daily (J)', 'Zilnic (J)')}</b>: ${L2('three missions a day, one a week, a gift every day, the rested bonus and the season track.', 'trei misiuni pe zi, una pe săptămână, un dar în fiecare zi, bonusul de odihnă și drumul de sezon.')}</div>`); } catch (e) { } return r; });
window.__DAY = { DAY, COSM, TRACK, CAL, DAY_M, WEEK_M, SEASON_COS, dayId, weekId, load: d => loadGame(d), kill: (...a) => killMonster(...a), pick: L => pickupLoot(L), ghost: { make: netGhostMake, state: netGhostState, label: g => netGhostLabel(g) }, rosterGet, rosterMerge };
