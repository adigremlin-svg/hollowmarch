// ---- v102: nemesis, bestiary, ashfall (all names original)
const TALES = { last: null, ashT: 0, packT: 0, emT: 0 };
const tzName = id => (ZONES[id] && ZONES[id].name) || id;
const zMood = id => (ZONES[id] && ZONES[id].mood) || '';
// player data kept in the save
savePlayer = wrap(savePlayer, function (orig, p, ...a) { const o = orig(p, ...a); try { o.bestiary = p.bestiary || {}; o.nemesis = p.nemesis || null; o.embers = p.embers || 0; o.nemKills = p.nemKills || 0; } catch (e) { } return o; });
TALES.typLvl = () => { const ms = (G.zone.monsters || []).filter(m => !m.boss && !m.thrall && m.team !== 'p'); if (!ms.length) return Math.max(1, G.player.level); const l = ms.map(m => m.lvl).sort((a, b) => a - b); return l[Math.floor(l.length / 2)]; };
TALES.spot = (dMin, dMax) => { const z = G.zone, p = G.player, c = [];
  for (let y = 1; y < z.H - 1; y += 1) for (let x = 1; x < z.W - 1; x += 1) if (isWalk(z, x, y) && isWalk(z, x + 1, y) && isWalk(z, x - 1, y) && isWalk(z, x, y + 1) && isWalk(z, x, y - 1)) { const X = tw(x), Y = tw(y), d = Math.hypot(X - p.x, Y - p.z); if (d >= dMin && d <= dMax) c.push([X, Y]); }
  return c.length ? c[Math.floor(Math.random() * c.length)] : null; };
TALES.foe = m => m && m.type === 'monster' && !m.ally && m.team !== 'p';

// ---------- 1. Nemesis: the foe that kills you takes your gold and waits for you ----------
const NEM_A = ['Grisk', 'Vaulmar', 'Skethe', 'Ullard', 'Brannoc', 'Ysolt', 'Karrow', 'Thessaly', 'Dunmere', 'Oszik', 'Rhovan', 'Mirela', 'Gethwin', 'Sorrowjaw'];
const NEM_T = [h => 'the Heroslayer', h => 'Bane of ' + h, h => 'the Gloating', h => 'the Gold-Eater', h => 'Who Laughed Last', h => 'the Unforgiven'];
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) { try { if (TALES.foe(src)) TALES.last = { m: src, t: G.time, z: G.zone && G.zone.id }; } catch (e) { } return orig(pkt, src, ...a); });
playerDie = wrap(playerDie, function (orig, ...a) { const p = G.player, was = p && p.dead; const r = orig(...a);
  try { if (was || !p.dead || p.hardcore) return r; const L = TALES.last, z = G.zone && G.zone.id; TALES.pend = null;
    if (!L || G.time - L.t > 8 || L.z !== z || !['wild', 'dungeon'].includes(zMood(z))) return r; const m = L.m; if (m.boss || m.uber || m.tag === 'guardian' || m.thrall) return r;
    const N = p.nemesis;
    if (N && m.tag === 'nemesis') { N.rank = Math.min(6, (N.rank || 1) + 1); N.lvl = Math.max(N.lvl, m.lvl); TALES.pend = { grew: true }; }
    else if (!N) { p.nemesis = { kind: m.kind, name: pick(NEM_A) + ', ' + pick(NEM_T)(p.name), zone: z, lvl: m.lvl, rank: 1, gold: 0, at: Date.now() }; TALES.pend = { fresh: true }; }
    else TALES.pend = { fed: true };
  } catch (e) { console.warn('nemesis', e); }
  return r; });
respawn = wrap(respawn, function (orig, ...a) { const p = G.player, lost = Math.floor((p.gold || 0) * 0.1); const r = orig(...a);
  try { const N = p.nemesis, P = TALES.pend; TALES.pend = null; if (N && P) { N.gold = (N.gold || 0) + lost; const zn = tzName(N.zone);
      later(2.2, () => toast(P.fresh ? L2(`${N.name} has your blood and ${lost} of your gold. It now waits for you in ${zn}: your nemesis.`, `${N.name} ți-a luat sângele și ${lost} de aur. Te așteaptă acum în ${zn}: este nemesisul tău.`)
        : P.grew ? L2(`${N.name} grows stronger (rank ${N.rank}). It still waits in ${zn}.`, `${N.name} devine mai puternic (rangul ${N.rank}). Te așteaptă tot în ${zn}.`)
        : L2(`Your nemesis ${N.name} feeds on your fall and takes the gold.`, `Nemesisul tău, ${N.name}, se hrănește din căderea ta și ia aurul.`), '#ff5a4a')); } } catch (e) { }
  return r; });
TALES.spawnNem = () => { const p = G.player, N = p && p.nemesis; if (!N || !G.zone || G.zone.id !== N.zone || p.dead) return;
  if (G.zone.monsters.some(m => m.tag === 'nemesis' && !m.dead)) return; if (!MONSTERS[N.kind]) { p.nemesis = null; return; }
  const s = TALES.spot(14, 34) || TALES.spot(8, 60); if (!s) return; const R = N.rank || 1, lv = Math.max(N.lvl, TALES.typLvl()) + R;
  const pool = Object.keys(CHAMP_MODS), mods = []; while (mods.length < Math.min(4, 1 + R) && mods.length < pool.length) { const k = pick(pool); if (!mods.includes(k)) mods.push(k); }
  const m = spawnMonster(G.zone, N.kind, s[0], s[1], lv, { name: N.name, unique: true, mods, tag: 'nemesis' });
  m.life = m.maxLife = Math.round(m.maxLife * (4 + R)); m.dmg = m.dmg.map(v => Math.round(v * (1.15 + 0.1 * R))); m.xp = Math.round(m.xp * (4 + R)); m.aggro = 16; try { m.rig.root.scale.multiplyScalar(1.4); } catch (e) { } m.rad *= 1.25;
  FX.ring(m.x, m.z, 0xff3020, 4, 1); later(1.5, () => toast(L2(`Your nemesis ${N.name} is here (rank ${R}). Take back what is yours!`, `Nemesisul tău, ${N.name}, este aici (rangul ${R}). Ia-ți înapoi ce e al tău!`), '#ff5a4a')); return m; };
changeZone = wrap(changeZone, function (orig, ...a) { const r = orig(...a); try { TALES.zoneIn(); } catch (e) { console.warn('tales zone', e); } return r; });
TALES.zoneIn = () => { TALES.ashEnd(true); const p = G.player; if (!p || !G.zone) return;
  if (p.nemesis && G.zone.id === p.nemesis.zone) later(1.2, () => { try { TALES.spawnNem(); } catch (e) { } });
  if (zMood(G.zone.id) === 'wild' && p.level >= 5) { const now = Date.now(), lastA = +(lsGet('hollowmarch_ash_t') || 0), first = !p.quests['ash#'];
    if ((first && p.level >= 6) || (now - lastA > 4 * 60000 && chance(0.3))) later(4, () => { try { if (zMood(G.zone.id) === 'wild') TALES.ashStart(); } catch (e) { } }); } };
killMonster = wrap(killMonster, function (orig, m, src, ...a) { const was = !m.dead; const r = orig(m, src, ...a);
  try { if (!was || m.thrall || !TALES.foe(m)) return r; const p = G.player;
    p.bestiary = p.bestiary || {}; const before = p.bestiary[m.kind] || 0, now = before + 1; p.bestiary[m.kind] = now; const tb = BEST.tier(before), ta = BEST.tier(now);
    if (ta > tb) toast(L2(`Bestiary: ${MONSTERS[m.kind].name} mastered to rank ${ta} (+${BEST.PCT[ta]}% damage against them).`, `Bestiar: ${MONSTERS[m.kind].name} stăpânit la rangul ${ta} (+${BEST.PCT[ta]}% daune împotriva lor).`), '#d8c080');
    if (m.tag === 'nemesis' && p.nemesis) { const N = p.nemesis, R = N.rank || 1, X = m.x, Z = m.z, lv = m.lvl, zone = G.zone; p.nemesis = null; p.nemKills = (p.nemKills || 0) + 1;
      const list = [genGear(lv + 2, 300, 'rare'), genGear(lv + 2, 300, 'rare')]; if (R >= 2 || chance(0.4)) list.push(genGear(lv + 2, 300, 'unique')); if (R >= 4) list.push(genGear(lv + 3, 400, 'set'));
      list.forEach((it, i) => later(0.2 + i * 0.12, () => { if (G.zone === zone && it) spawnLoot(it, X, Z, 0, 2); })); const g = (N.gold || 0) * 2 + lv * 60 * R; for (let i = 0; i < 4; i++) later(0.1 * i, () => { if (G.zone === zone) spawnLoot(null, X, Z, Math.round(g / 4), 2); });
      FX.ring(X, Z, 0xffd040, 7, 1.2); FX.burst(X, 2, Z, 0xffc040, 160, 9, { size: 0.55 }); G.shake = 0.3; try { AudioSys.play('quest'); } catch (e) { }
      later(1, () => toast(L2(`Vengeance! ${N.name} is dead. Your gold comes back twice over.`, `Răzbunare! ${N.name} a murit. Aurul tău se întoarce dublu.`), '#ffd040')); saveGame(); }
    if (m.ash && TALES.ash) { const e = m.unique ? 8 : m.champ ? 4 : chance(0.6) ? 1 : 0; if (e) { p.embers = (p.embers || 0) + e; TALES.ash.got += e; if (e > 1) UI.floatText(m.x, 2.6, m.z, '+' + e + ' ' + L2('embers', 'jar'), '#ff8a3a'); } }
  } catch (e) { console.warn('tales kill', e); }
  return r; });

// ---------- 2. Bestiary: kill counts per kind, ranks with permanent bonuses ----------
const BEST = { N: [0, 50, 200, 500], PCT: [0, 5, 10, 15] };
BEST.tier = n => n >= 500 ? 3 : n >= 200 ? 2 : n >= 50 ? 1 : 0;
BEST.FL = { Undead: ['They rose because something below the ground called. Fire and blunt iron answer best.', 'S-au ridicat pentru că ceva de sub pământ i-a chemat. Focul și fierul greu le răspund cel mai bine.'],
  Demon: ['Ash given hunger. They remember the old fire and want it back.', 'Cenușă căreia i s-a dat foame. Își amintesc focul cel vechi și îl vor înapoi.'],
  Beast: ['Creatures of the march, twisted by the long dusk. They hunt in packs and flee from nothing.', 'Creaturi ale ținutului, sucite de lungul amurg. Vânează în haite și nu fug de nimic.'],
  Construct: ['Made, not born. Whoever made them is long gone; the orders remain.', 'Făcuți, nu născuți. Cine i-a făcut a dispărut demult; ordinele au rămas.'],
  Spirit: ['What is left when a soul will not let go. Iron passes through them more easily than words.', 'Ce rămâne când un suflet nu vrea să plece. Fierul trece prin ei mai ușor decât vorbele.'] };
BEST.flav = D => { const t = Object.keys(BEST.FL).find(k => String(D.type || '').includes(k)); return t ? L2(BEST.FL[t][0], BEST.FL[t][1]) : L2('Little is written about this one. Your notes will be the first.', 'Puțin s-a scris despre acesta. Notițele tale vor fi primele.'); };
BEST.bonus = kind => { const p = G.player; return BEST.PCT[BEST.tier((p.bestiary || {})[kind] || 0)]; };
damageMonster = wrap(damageMonster, function (orig, m, pkt, src, ...a) { try { if (pkt && m && !m.dead && D3F.mine(src) && !pkt._area) { const b = BEST.bonus(m.kind); if (b) pkt = D3F.scale(pkt, 1 + b / 100); } } catch (e) { } return orig(m, pkt, src, ...a); });
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) { try { if (TALES.foe(src) && BEST.tier(((G.player.bestiary || {})[src.kind]) || 0) >= 3) pkt = D3F.scale(pkt, 0.9); } catch (e) { } return orig(pkt, src, ...a); });
BEST.html = () => { const p = G.player, b = p.bestiary || {}, ks = Object.keys(b).filter(k => MONSTERS[k]).sort((x, y) => b[y] - b[x]);
  if (!ks.length) return `<p style="color:var(--dim)">${L2('Slay foes to fill these pages.', 'Ucide monștri ca să umpli aceste pagini.')}</p>`;
  return ks.map(k => { const D = MONSTERS[k], n = b[k], t = BEST.tier(n), nx = BEST.N[t + 1];
    return `<div style="border-top:1px solid #3a2e1e;padding:6px 0"><b style="color:${t >= 3 ? '#ffd040' : t ? '#d8c080' : '#e6dcc6'}">${esc(D.name)}</b> <span style="color:var(--dim);font-size:12px">${esc(D.type || '')}</span>
      <div style="font-size:13px">${L2('Slain', 'Uciși')}: ${n}${nx ? ` / ${nx}` : ''} · ${L2('rank', 'rang')} ${t}${t ? ` · +${BEST.PCT[t]}% ${L2('damage', 'daune')}` : ''}${t >= 3 ? ` · −10% ${L2('damage taken', 'daune primite')}` : ''}</div>
      <div style="font-size:12px;color:var(--dim);font-style:italic">${BEST.flav(D)}</div></div>`; }).join(''); };

// quest log: nemesis + bestiary + embers
UI.renderQuest = wrap(UI.renderQuest, function (orig, ...a) { const r = orig.apply(this, a);
  try { const el = $('#pQuest'), p = G.player; if (!el || !p) return r; const N = p.nemesis, b = p.bestiary || {};
    let h = `<div class="quest" id="qNem"><h3 style="color:#ff6a5a">${L2('Nemesis', 'Nemesis')}</h3>` + (N ? `<p><b>${esc(N.name)}</b> (${esc(MONSTERS[N.kind] ? MONSTERS[N.kind].name : N.kind)}) · ${L2('rank', 'rangul')} ${N.rank || 1}<br>${L2('Waits in', 'Te așteaptă în')} ${esc(tzName(N.zone))} · ${L2('carries', 'are')} ${(N.gold || 0).toLocaleString()} ${L2('of your gold', 'din aurul tău')}</p>`
      : `<p style="color:var(--dim)">${L2('No foe hunts you. The next one that kills you will.', 'Niciun dușman nu te vânează. Următorul care te ucide o va face.')}${p.nemKills ? ` ${L2('Nemeses slain', 'Nemesis învinși')}: ${p.nemKills}.` : ''}</p>`) + `</div>`;
    h += `<div class="quest"><h3 style="color:#ff8a3a">${L2('Embers', 'Jar')}: ${p.embers || 0}</h3><p style="color:var(--dim);font-size:13px">${L2('Gathered during an Ashfall. Spend them at an Ember Coffer, which appears while the ash falls.', 'Se adună în timpul Nopților de Cenușă. Le cheltui la un Cufăr de Jar, care apare cât timp cade cenușa.')}</p></div>`;
    h += `<details class="quest" id="qBest"><summary style="cursor:pointer;font:600 15px Cinzel,serif;color:#d8c080;padding:4px 0;min-height:32px">${L2('Bestiary', 'Bestiar')} (${Object.keys(b).length})</summary>${BEST.html()}</details>`;
    const h2 = el.querySelector('h2'); if (h2) h2.insertAdjacentHTML('afterend', h); else el.insertAdjacentHTML('beforeend', h);
    if (TALES.bestOpen) { const d = el.querySelector('#qBest'); if (d) d.open = true; } const d = el.querySelector('#qBest'); if (d) d.addEventListener('toggle', () => { TALES.bestOpen = d.open; });
  } catch (e) { console.warn('quest tales', e); }
  return r; });

// ---------- 3. Ashfall: ash rains on a wild land; more and fiercer foes, embers, and an Ember Coffer ----------
const ASH_LEN = 300, COFFER = 20;
TALES.ui = () => { if (TALES.el) return; const st = document.createElement('style'); st.textContent = `#ashveil{position:fixed;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(110,36,8,.38) 100%);transition:opacity 1.5s;opacity:0}
body.panels #ashbar{display:none}#ashbar{position:fixed;left:calc(8px + env(safe-area-inset-left,0px));top:calc(36px + env(safe-area-inset-top,0px));z-index:5;background:rgba(30,10,4,.8);border:1px solid #8a3a14;border-radius:4px;padding:3px 9px;font:600 13px Cinzel,serif;color:#ffb070;pointer-events:none}`; document.head.appendChild(st);
  const v = document.createElement('div'); v.id = 'ashveil'; document.body.appendChild(v); const b = document.createElement('div'); b.id = 'ashbar'; b.hidden = true; document.body.appendChild(b); TALES.el = { v, b }; };
TALES.ashStart = () => { const p = G.player, z = G.zone; if (TALES.ash || !z) return; TALES.ui(); p.quests['ash#'] = (p.quests['ash#'] || 0) + 1; lsSet('hollowmarch_ash_t', String(Date.now()));
  TALES.ash = { zone: z.id, t0: G.time, got: 0, lvl: TALES.typLvl() + 1 }; TALES.packT = 3; TALES.el.v.style.opacity = '1'; TALES.el.b.hidden = false;
  const s = TALES.spot(10, 22) || TALES.spot(6, 40); if (s) { const o = makeObject(z, { k: 'chest', x: s[0], z: s[1] }); o.ashc = true; o.label = L2(`Ember Coffer (${COFFER} embers)`, `Cufăr de Jar (${COFFER} jar)`); TALES.ash.coffer = o; try { glowSprite(0xff6a20, 2.2, o.mesh, 0.9); } catch (e) { } }
  G.shake = 0.2; try { AudioSys.play('roar', 0.5); } catch (e) { }
  toast(L2('Ashfall! Ash rains on the land: foes gather, stronger and hungrier. Their embers open the Ember Coffer.', 'Noapte de Cenușă! Cenușa cade peste ținut: monștrii se adună, mai puternici și mai flămânzi. Jarul lor deschide Cufărul de Jar.'), '#ff8a3a'); };
TALES.ashEnd = (silent) => { const A = TALES.ash; if (!A) return; TALES.ash = null; if (TALES.el) { TALES.el.v.style.opacity = '0'; TALES.el.b.hidden = true; }
  try { if (A.coffer && G.zones[A.zone]) { const z = G.zones[A.zone], o = A.coffer; if (o.mesh && o.mesh.parent) o.mesh.parent.remove(o.mesh); const i = z.objects.indexOf(o); if (i >= 0) z.objects.splice(i, 1); } } catch (e) { }
  if (!silent) toast(L2(`The ash settles. You gathered ${A.got} embers (you have ${G.player.embers || 0}).`, `Cenușa se așază. Ai adunat ${A.got} jar (ai ${G.player.embers || 0}).`), '#ffb070'); };
useObject = wrap(useObject, function (orig, o, ...a) {
  if (o && o.ashc) { const p = G.player; if ((p.embers || 0) < COFFER) { toast(L2(`The coffer wants ${COFFER} embers. You have ${p.embers || 0}.`, `Cufărul cere ${COFFER} jar. Ai ${p.embers || 0}.`), '#ff8a3a'); try { AudioSys.play('error'); } catch (e) { } return; }
    p.embers -= COFFER; const lv = (TALES.ash ? TALES.ash.lvl : TALES.typLvl()) + 2; const list = [genGear(lv, 250, 'rare'), genGear(lv, 250), genGear(lv, 250)]; if (chance(0.2)) list.push(genGear(lv, 300, chance(0.5) ? 'unique' : 'set'));
    if (chance(0.1) && typeof D3F !== 'undefined' && D3F.makeEcho) list.push(D3F.makeEcho()); list.forEach((it, i) => later(0.15 * i, () => { if (it) spawnLoot(it, o.x, o.z, 0, 1.2); })); spawnLoot(null, o.x, o.z, lv * irnd(40, 90), 1.2);
    FX.burst(o.x, 1, o.z, 0xff7a20, 90, 6, { size: 0.5 }); try { AudioSys.play('chest'); } catch (e) { } UI.dirty = true; return; }
  return orig(o, ...a); });
simStep = wrap(simStep, function (orig, dt, ...a) { const r = orig(dt, ...a);
  try { const A = TALES.ash, p = G.player; if (!A || inTitle || !p || !G.zone) return r; if (G.zone.id !== A.zone) { TALES.ashEnd(true); return r; }
    const left = ASH_LEN - (G.time - A.t0); if (left <= 0) { TALES.ashEnd(false); return r; }
    const txt = `${L2('Ashfall', 'Noapte de Cenușă')} · ${fmtTime(left)} · ${L2('embers', 'jar')} ${p.embers || 0}`; if (TALES.el.b.textContent !== txt) TALES.el.b.textContent = txt;
    TALES.emT -= dt; if (TALES.emT <= 0) { TALES.emT = 0.12; for (let i = 0; i < 3; i++) { const x = p.x + rnd(-12, 12), z = p.z + rnd(-12, 12); FX.add.emit(x, rnd(5, 8), z, rnd(-0.3, 0.3), -rnd(1.2, 2.2), rnd(-0.3, 0.3), chance(0.25) ? 0xff6a20 : 0x5a5450, rnd(0.25, 0.5), 3.5); } }
    TALES.packT -= dt; if (TALES.packT <= 0 && !p.dead) { TALES.packT = 22; const alive = G.zone.monsters.filter(m => m.ash && !m.dead).length; if (alive < 28) {
      const kinds = [...new Set(G.zone.monsters.filter(m => !m.boss && !m.unique && !m.thrall && m.team !== 'p' && MONSTERS[m.kind] && !MONSTERS[m.kind].boss).map(m => m.kind))]; const s = TALES.spot(11, 18);
      if (kinds.length && s) { const k = pick(kinds), n = irnd(4, 6), champ = chance(0.3), mods = champ ? [pick(Object.keys(CHAMP_MODS))] : [];
        for (let i = 0; i < n; i++) { const a2 = i / n * TAU, X = s[0] + Math.cos(a2) * 1.4, Z = s[1] + Math.sin(a2) * 1.4; if (!circleFree(X, Z, 0.4)) continue; const m = spawnMonster(G.zone, k, X, Z, A.lvl, champ ? { champ: true, mods } : {}); m.ash = true; m.life = m.maxLife = Math.round(m.maxLife * 1.3); m.dmg = m.dmg.map(v => Math.round(v * 1.2)); m.state = 'chase'; m.aggro = 30; }
        FX.ring(s[0], s[1], 0xff5a20, 3, 0.6); } } }
  } catch (e) { console.warn('ash', e); }
  return r; });
window.__TALES = { TALES, BEST, dbg: { km: (...a) => killMonster(...a), die: () => playerDie(), respawn: () => respawn(), uo: o => useObject(o) } };
// v105: magic and rare gear can roll sockets too (before, only plain white gear could, and the loot filter often hid it)
TALES.sock = (it, ch, max) => { try { const B = BASES[it.base]; if (!B || !B.sock) return; const keep = (it.socketed || []).length; if (chance(ch)) it.sockets = Math.max(keep, irnd(1, Math.min(B.sock, max))); else it.sockets = keep; } catch (e) { } };
makeMagic = wrap(makeMagic, function (orig, it, ...a) { const r = orig(it, ...a); TALES.sock(it, 0.25, 2); return r; });
makeRare = wrap(makeRare, function (orig, it, ...a) { const r = orig(it, ...a); TALES.sock(it, 0.2, chance(0.3) ? 2 : 1); return r; });
lootHidden = wrap(lootHidden, function (orig, it, ...a) { if (it && it.rarity === 'normal' && it.sockets >= 1) return false; return orig(it, ...a); });
// legendary (unique) and set gear: 20% chance of a socket; Ancient 50%; Primal always has one (jewellery too)
makeUnique = wrap(makeUnique, function (orig, it, ...a) { const r = orig(it, ...a); TALES.sock(it, 0.2, 1); return r; });
makeSetItem = wrap(makeSetItem, function (orig, ...a) { const it = orig(...a); if (it) TALES.sock(it, 0.2, 1); return it; });
try { applyTier = wrap(applyTier, function (orig, it, tier, ...a) { const had = it && it.tier; const r = orig(it, tier, ...a); try { if (it && !had && it.tier && !(it.sockets > 0)) { if (it.tier === 'primal') it.sockets = 1; else if (it.tier === 'ancient') TALES.sock(it, 0.5, 1); } } catch (e) { } return r; }); } catch (e) { }
window.__TALES.tier = (...a) => applyTier(...a);
// v107: on a phone, tapping a belt potion just drinks it (the tap no longer opens its description)
{ const tch = () => { try { return (typeof TOUCH !== 'undefined' && TOUCH.on) || document.body.classList.contains('touch'); } catch (e) { return false; } };
  const belt = document.getElementById('belt');
  if (belt) { belt.addEventListener('mousemove', e => { if (tch()) { e.stopImmediatePropagation(); try { UI.hideTip(); } catch (er) { } } }, true);
    belt.addEventListener('mousedown', () => { if (tch()) setTimeout(() => { try { UI.hideTip(); } catch (er) { } }, 0); }, true);
    belt.addEventListener('touchend', () => { setTimeout(() => { try { UI.hideTip(); } catch (er) { } }, 30); }, { passive: true }); } }
// v108: Games of Chance with every tier: magic, rare, legendary or set, Ancient and (rarely) Primal. Items stay unknown until bought.
const GAMB = { P: [['primal', 0.004], ['ancient', 0.03], ['legend', 0.06], ['rare', 0.25], ['magic', 1]] };
GAMB.odds = () => { let prev = 0; return GAMB.P.map(([k, c]) => { const v = Math.min(1, c) - prev; prev = Math.min(1, c); return [k, v]; }); };
GAMB.legend = (base, ilvl) => { const B = BASES[base]; let us = UNIQUES.filter(u => u.base === base && u.lvl <= ilvl + 2 && !u.noDrop), out = null;
  const sets = []; for (const k in SETS) SETS[k].pieces.forEach((P, i) => { if (P.base === base && P.lvl <= ilvl + 3) sets.push([k, i]); });
  if (!us.length && !sets.length) { us = UNIQUES.filter(u => BASES[u.base] && BASES[u.base].slot === B.slot && u.lvl <= ilvl + 2 && !u.noDrop); for (const k in SETS) SETS[k].pieces.forEach((P, i) => { if (BASES[P.base] && BASES[P.base].slot === B.slot && P.lvl <= ilvl + 3) sets.push([k, i]); }); }
  if (sets.length && (!us.length || chance(0.4))) { const [k, i] = pickSetPiece(sets); out = makeSetItem(k, i, ilvl); }
  else if (us.length) { const u = pickUnique(us); out = newItem(u.base, { ilvl }); makeUnique(out, u); }
  return out; };
gambleRoll = function (it) {
  const p = G.player, ilvl = it.ilvl || p.level + 2, x = Math.random(); let out = null, tier = null;
  const k = GAMB.P.find(([, c]) => x < c)[0];
  if (k === 'primal' || k === 'ancient' || k === 'legend') { out = GAMB.legend(it.base, ilvl); if (out && k !== 'legend') { try { applyTier(out, k); tier = out.tier; } catch (e) { } } }
  if (!out) { out = newItem(it.base, { ilvl }); if (k !== 'magic') makeRare(out); else makeMagic(out); }
  const col = itemColor(out); const tn = tier === 'primal' ? 'PRIMAL ' : tier === 'ancient' ? 'Ancient ' : '';
  toast(`${L2('You won', 'Ai câștigat')}: ${tn}${itemName(out)}`, col);
  if (out.rarity === 'unique' || out.rarity === 'set') { AudioSys.play('quest'); p.gambleWin = 1; try { const P = G.player; FX.burst(P.x, 1.6, P.z, tier === 'primal' ? 0xff3a3a : tier === 'ancient' ? 0xff8a3a : 0xe0b040, tier ? 160 : 90, 6, { size: 0.5 }); G.shake = tier ? 0.3 : 0.12; VIB.go(tier === 'primal' ? [80, 50, 80, 50, 200] : [60, 40, 90], 0); } catch (e) { } }
  return out;
};
itemTipHTML = wrap(itemTipHTML, function (orig, it, ...a) { let h = orig(it, ...a); try { if (it && it.gamble) h = h.replace(/<div style="color:#c9a463">[^<]*Unknown[^<]*<\/div>/, `<div style="color:#c9a463">${L2('Unidentified. Buy it to find out what it is: magic, rare, legendary, set, Ancient or even Primal.', 'Neidentificat. Cumpără-l ca să afli ce e: magic, rar, legendar, de set, Ancient sau chiar Primal.')}</div>`); } catch (e) { } return h; });
UI.renderVendor = wrap(UI.renderVendor, function (orig, ...a) { const r = orig.apply(this, a);
  try { if (this.vendorKind !== 'gamble') return r; const el = $('#pVendor'), h2 = el && el.querySelector('h2'); if (!h2 || el.querySelector('.godds')) return r;
    const N = { magic: [L2('Magic', 'Magic'), '#7b8cff'], rare: [L2('Rare', 'Rar'), '#f0dc57'], legend: [L2('Legendary or set', 'Legendar sau set'), '#c9a463'], ancient: [L2('Ancient', 'Ancient'), '#ff8a3a'], primal: [L2('Primal', 'Primal'), '#ff4a4a'] };
    const o = GAMB.odds().reverse().map(([k, v]) => `<span style="color:${N[k][1]};white-space:nowrap">${N[k][0]} ${(v * 100).toFixed(v < 0.01 ? 1 : 0)}%</span>`).join(' · ');
    h2.insertAdjacentHTML('afterend', `<div class="godds" style="font-size:13px;margin:-2px 0 8px;line-height:1.5">${L2('Every item is unidentified. Odds', 'Toate itemele sunt neidentificate. Șanse')}: ${o}</div>`); } catch (e) { }
  return r; });
window.__GAMB = { GAMB, roll: it => gambleRoll(it), base: () => gambleBase() };
