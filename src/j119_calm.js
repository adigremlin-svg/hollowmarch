// ===================== v143: a calmer screen, foes that grow with the hero, rarer and far stronger legendaries =====================
// 1. Messages. One small box under the top edge, two lines at most, one or two at a time, never on top of the place name.
//    What only colours the world (Edrin's remarks, "something stirs", counters, hints) is shown at most once in 40 seconds
//    and never while a zone is being entered; the Quest log keeps the last messages in full.
const MSG = {
  all: lsGet('hollowmarch_allmsg') === '1', q: [], log: [], last: new Map(), quietT: 0, hold: 0, ach: null,
  QUIET: /^Something stirs|^Ceva se mișcă|^Edrin:|: \d+ (of|din) \d+\.?$|^Wave \d|^Valul \d|coins jingling|^Season journey:|^Bounty: |limps in|șchiopătând|heads back to|^The gift of the day|^Te așteaptă darul|^Rested:|^Odihnit:|rested bonus|Bonusul de odihnă|is rebuilding|se reconstruiește|^Welcome back|^Speak with Elder|arrives in Cinderwatch|^Mana potion drunk|^The party travels|^Season track|^Drumul de sezon|^Ashfall|^Noapte de Cenușă|^The ash settles|^Cenușa se așază|^Pilgrims speak|^Ash falls|^A lighthouse|finds a letter|găsește printre|^Echo stones|^Pietrele-ecou|A warband approaches|^You lost \d|^Bestiary:|^Bestiar:|^Your hero is saved|stirs!$|skeletons are healed|ritual|^Season journey|^Daily rift|^Weekly rift|^Riftul/,
  // a long message: its first sentences, up to about 80 letters (the log has the rest)
  short(s) { if (s.length <= 84) return s; const P = s.match(/[^.!?]+[.!?]+["”]?\s*/g) || [s]; let o = P[0]; for (let i = 1; i < P.length && (o + P[i]).trim().length <= 84; i++) o += P[i]; o = o.trim(); return o.length <= 120 ? o : o.slice(0, 110).replace(/\s+\S*$/, '') + '…'; },
  push(raw, col) {
    const s = String(LANGX.tr(raw) ?? raw), now = performance.now(), quiet = this.QUIET.test(String(raw)) || this.QUIET.test(s);
    if (this.log[0] !== s) { this.log.unshift(s); this.log.length = Math.min(this.log.length, 14); }
    if (now - (this.last.get(s) ?? -1e9) < (this.all ? 1500 : 12000)) return; // said a moment ago
    const A = /^Achievement: (.+?)(?: \(\+([\d.,]+) gold\))?$/.exec(raw); // several at once become one line
    if (A) { const g = +(A[2] || '0').replace(/\D/g, ''); if (this.ach) { this.ach.n++; this.ach.g += g; } else { this.ach = { n: 1, g, s }; setTimeout(() => { const a = this.ach; this.ach = null; this.add(a.n > 1 ? L2(`${a.n} achievements (+${a.g.toLocaleString('en')} gold)`, `${a.n} realizări (+${a.g.toLocaleString('ro')} aur)`) : a.s, '#ffd76a'); }, 500); } return; }
    if (quiet && !this.all) { if (now < this.quietT || now < this.hold || this.q.length || $('#toasts').children.length) return; this.quietT = now + 40000; }
    this.last.set(s, now); if (this.last.size > 60) this.last.delete(this.last.keys().next().value); this.add(s, col);
  },
  add(s, col) { this.q.push([this.short(s), col]); while (this.q.length > 3) this.q.shift(); this.pump(); },
  pump() {
    clearTimeout(this.tm); const now = performance.now(), box = $('#toasts'); if (!this.q.length || !box) return;
    if (now < this.hold) { this.tm = setTimeout(() => this.pump(), this.hold - now + 20); return; } if (box.children.length >= 2) return;
    const [s, col] = this.q.shift(), d = document.createElement('div'); d.className = 'toast'; d.textContent = s; if (col) d.style.color = col; box.appendChild(d); setTimeout(() => { d.remove(); this.pump(); }, 2600); if (this.q.length) this.pump();
  },
  zone() { this.hold = performance.now() + 1900; $('#toasts').textContent = ''; this.q = this.q.slice(-1); this.pump(); },
};
toast = function (msg, col) { try { if (msg !== undefined && msg !== null) MSG.push(msg, col); } catch (e) { console.warn('toast', e); } };
changeZone = wrap(changeZone, function (orig, ...a) { MSG.hold = performance.now() + 1900; const r = orig(...a); try { if (!inTitle) MSG.zone(); } catch (e) { } return r; });
// the place name: small and short; the second line only the first time a place is seen, and nothing when one just walks back in
UI.zoneTitle = function (id) {
  const Z = ZONES[id], el = $('#zonename'), now = performance.now(); if (!Z || !el) return; const S = this._zs || (this._zs = {}); let K = []; try { K = JSON.parse(lsGet('hollowmarch_zseen') || '[]'); } catch (e) { }
  const first = !K.includes(id); if (!first && !MSG.all && now - (S[id] ?? -1e9) < 180000) { el.style.opacity = 0; return; } S[id] = now; if (first) { K.push(id); lsSet('hollowmarch_zseen', JSON.stringify(K)); }
  el.innerHTML = esc(Z.name) + (first ? `<small>${esc(Z.sub)}</small>` : ''); el.style.opacity = 1; clearTimeout(this.zt); this.zt = setTimeout(() => el.style.opacity = 0, first ? 1800 : 1100);
};
assetMenuHTML = wrap(assetMenuHTML, function (orig, ...a) { return orig(...a) + `<label class="vol"><input type="checkbox" id="allMsgChk"${MSG.all ? ' checked' : ''} style="flex:0">${L2('Show every message', 'Arată toate mesajele')}</label>`; });
document.addEventListener('change', e => { if (e.target && e.target.id === 'allMsgChk') { MSG.all = e.target.checked; lsSet('hollowmarch_allmsg', MSG.all ? '1' : '0'); } });
UI.renderQuest = wrap(UI.renderQuest, function (orig) { orig.call(this); const el = $('#pQuest'); if (!el || !MSG.log.length) return; const d = document.createElement('div'); d.className = 'quest msglog'; d.innerHTML = `<h3>${L2('Latest messages', 'Ultimele mesaje')}</h3>` + MSG.log.slice(0, 8).map(s => `<p>${esc(s)}</p>`).join(''); el.appendChild(d); });
{ const st = document.createElement('style'); st.textContent = `#toasts,body.touch #toasts{bottom:auto;top:calc(58px + env(safe-area-inset-top,0px));gap:3px;z-index:6}
.toast{box-sizing:border-box;max-width:min(330px,calc(var(--W)*40));padding:3px 22px;font-size:12.5px;line-height:1.2;text-align:center;text-wrap:balance;animation:msgin 2.6s forwards;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
@keyframes msgin{0%{opacity:0}8%{opacity:.95}80%{opacity:.95}100%{opacity:0}}
#zonename{font-size:20px!important;top:54px!important;padding-bottom:0!important;background:none!important;transition:opacity .5s}#zonename small{font-size:12px;max-width:calc(var(--W)*46);white-space:normal;margin:auto}
body.panels #toasts,body.winopen #toasts{top:calc(6px + env(safe-area-inset-top,0px));z-index:60}.msglog p{font-size:12px;margin:.2em 0;color:var(--dim)}`; document.head.appendChild(st); }

// 2. Foes follow the hero's strength. Everything is easier than before; weak gear or a level below the place makes it easier
//    still, and a hero in full legendary gear meets nearly the old foes. Torment and rift tiers stay a choice on top.
const POW = {
  LIFE: 0.85, DMG: 0.75, R: { normal: 0.2, magic: 0.42, rare: 0.66, set: 0.95, unique: 1 },
  gear(p) { let s = 0, w = 0; for (const k of EQ_SLOTS) { const c = k === 'rh' ? 2.5 : k === 'torso' ? 1.5 : 1; w += c; const it = p.equip && p.equip[k]; if (!it || !BASES[it.base]) { if (k === 'lh' && p.equip.rh && BASES[p.equip.rh.base].twoH) w -= c; continue; } const q = it.rw ? 0.95 : (this.R[it.rarity] || 0.2) * (it.tier ? 1.12 : 1); s += c * q * clamp(Math.max(it.ilvl || 1, it.reqLvl || 1) / Math.max(1, p.level), 0.45, 1.1); } return w ? s / w : 0; },
  at(lvl) { const p = G.player; if (!p || !p.equip) return 1; if (typeof SRV !== 'undefined' && SRV.on) return 0.85; const g = this.gear(p), rift = G.zone && G.zone.id === 'rift'; let f = 0.62 + 0.42 * g; if (!rift) f *= clamp(1 - 0.05 * Math.max(0, lvl - p.level), 0.65, 1); return clamp(f, rift ? 0.7 : 0.45, 1.08); },
  soft(k, lvl) { const p = G.player, w = p && (p.difficulty || 0) === 0 ? clamp((lvl - 1) / 6, 0, 1) : 1; return 1 - (1 - k) * w; }, // the first levels already have their own easing (EZB)
  life(lvl) { return this.soft(this.LIFE * this.at(lvl), lvl); }, dmg(lvl) { return this.soft(this.DMG * this.at(lvl), lvl); },
};
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o, ...a) { const m = orig(z, kind, x, y, lvl, o, ...a); try { if (m && !(o && o.ally)) { m.k143 = POW.life(m.lvl || lvl); m.life = m.maxLife = Math.max(1, Math.round(m.maxLife * m.k143)); } } catch (e) { } return m; });
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) {
  try { const p = G.player; if (p && pkt && (!src || src.type === 'monster')) { const k = POW.dmg(src && src.lvl || p.level); pkt = { ...pkt }; for (const f of ['phys', 'fire', 'cold', 'light', 'magic', 'pois']) if (typeof pkt[f] === 'number') pkt[f] *= k; POW.k = k; } } catch (e) { }
  try { return orig(pkt, src, ...a); } finally { POW.k = 1; } });
BAL2.diffK = wrap(BAL2.diffK, function (orig) { return orig.call(BAL2) * (POW.k ?? 1) * 0.8; }); // the least a blow takes shrinks the same way
UI.renderWay = wrap(UI.renderWay, function (orig) { orig.call(this); if (this.wayMode === 'rift') return; const el = $('#pWay'), p = G.player; if (!el || !p) return; el.insertAdjacentHTML('beforeend', `<div class="g" style="font-size:12px;color:var(--dim);margin-top:8px">${L2(`Foes are at ${Math.round(100 * POW.at(p.level))}% strength. They grow with your level and your gear.`, `Monștrii au acum ${Math.round(100 * POW.at(p.level))}% din putere. Cresc odată cu nivelul și echipamentul tău.`)}</div>`); });

// 3. Legendary and set items: very rare, and worth it. Rewards that are promised by name (quests, calendar, the first gift)
//    and the first fall of each boss still give theirs.
const LEG = {
  sure: 0, first: 0, KEEP: 0.16, FORCED: 0.12, FULL: 1.6, SOFT: new Set(['leech', 'manaLeech', 'ias', 'fcr', 'frw', 'block', 'mf', 'gf', 'resAll', 'resFire', 'resCold', 'resLight', 'resPois']),
  up(it) { // stronger base and properties, once
    if (!it || it.pw || !(it.uniq || it.set) || !BASES[it.base]) return it; it.pw = 1; const B = BASES[it.base], body = !!(B.dmg || B.def), K = body ? this.FULL : 1.35;
    if (it.dmg) it.dmg = it.dmg.map(v => Math.round(v * 1.55)); if (it.def) it.def = Math.round(it.def * 1.7);
    const m = {}; for (const k in it.mods) { const v = it.mods[k]; m[k] = typeof v !== 'number' || v <= 0 || k === 'allSkills' || k.startsWith('fx_') || k === 'sk' ? v : Math.round(v * (this.SOFT.has(k) ? 1.25 : K)); } it.mods = m; return it; },
  walk(o, d = 0) { if (!o || typeof o !== 'object' || d > 5) return; if (o.base && o.rarity) { this.up(o); return; } for (const k in o) if (o[k] && typeof o[k] === 'object') this.walk(o[k], d + 1); },
  with(fn) { this.sure++; try { return fn(); } finally { this.sure--; } },
};
makeUnique = wrap(makeUnique, function (orig, it, u) { delete it.pw; const r = orig(it, u); LEG.up(it); return r; });
makeSetItem = wrap(makeSetItem, function (orig, ...a) { return LEG.up(orig(...a)); });
genGear = wrap(genGear, function (orig, ilvl, mf = 0, force) {
  const big = f => f === 'unique' || f === 'set'; if (LEG.sure) return orig(ilvl, mf, force);
  if (big(force)) { if (LEG.first > 0) { LEG.first--; return orig(ilvl, mf, force); } if (!chance(LEG.FORCED)) force = 'rare'; }
  const p = G.player, seen = p && p.uSeen && { ...p.uSeen }, last = p && p.uLast && [...p.uLast], free = !big(force); let it = orig(ilvl, mf, force);
  for (let i = 0; i < 6 && free && it && big(it.rarity); i++) { if (i === 0 && chance(LEG.KEEP)) return it; if (p) { p.uSeen = seen ? { ...seen } : {}; p.uLast = last ? [...last] : []; } it = orig(ilvl, mf, 'rare'); }
  return it; });
killMonster = wrap(killMonster, function (orig, m, ...a) { const p = G.player; let f = 0; try { if (m && !m.dead && m.boss && p && G.zone && G.zone.id !== 'rift') { p.quests = p.quests || {}; const k = 'leg#' + m.kind; if (!p.quests[k]) { p.quests[k] = 1; f = 1; } } } catch (e) { } const was = LEG.first; LEG.first = f; try { return orig(m, ...a); } finally { LEG.first = was; } });
if (typeof DAY !== 'undefined') DAY.legend = wrap(DAY.legend, function (orig, ...a) { return LEG.with(() => orig.apply(DAY, a)); });
questReward = wrap(questReward, function (orig, ...a) { return LEG.with(() => orig(...a)); });
// what a hero already owns is raised to the new strength too
playerFromSave = wrap(playerFromSave, function (orig, d, ...a) { const p = orig(d, ...a); try { for (const k of ['equip', 'inv', 'stash', 'stashTabs', 'swap']) LEG.walk(p[k]); } catch (e) { console.warn('legendary upgrade', e); } return p; });
window.__CALM = { playerFromSave: d => playerFromSave(d), makeUnique: (...a) => makeUnique(...a), MSG, POW, LEG, genGear: (...a) => genGear(...a), toast: (...a) => toast(...a), drop: m => dropFrom(m) };
