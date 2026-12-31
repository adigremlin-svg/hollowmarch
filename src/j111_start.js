// ===================== v136: a simpler start for new heroes =====================
// 1. A clean screen: a new hero sees the stick, attack, one skill, the potions and Menu. The other buttons appear one
//    by one, when they become useful (table EZ.BTN). Menu > Gameplay > "Show all buttons" brings them all at once.
// 2. One step at a time: one short objective line, a golden arrow on the ground that follows the walkable path to it,
//    and short tips shown only when they matter (they replace the nine-step tutorial). Act I quests come one by one.
// 3. Gentler first levels: foes of level 1-5 hit less and die sooner, no gold lost on death below level 6, and one
//    legendary item for the hero's class, wearable at once, in the first minutes (EZ.gift).
// 4. Create screen: Hardcore, Seasonal and the tips switch sit under "Advanced options".
// State lives in p.ez (new heroes only, saved): { talk, seen: {tip}, btn: {button}, leg, t }.
const EZ = {
  all: lsGet('hollowmarch_allbtn') === '1', guide: lsGet('hollowmarch_guide') !== '0',
  tip: null, tipT: 0, gap: 0, tick: 0, path: null, pathT: 0, pathKey: '', obj: null, f: {}, arrow: null,
  // button: [css selector, unlocked when, tip text]
  BTN: {
    inv: ['.hb[data-p=inv]', p => p.level >= 2 || EZ.gear(p), null],
    map: ['.hb[data-p=map],#bMap', p => p.level >= 2 || (p.quests.embers || 0) >= 2, () => L2('New: the map. It marks exits and foes.', 'Nou: harta. Îți arată ieșirile și monștrii.')],
    char: ['.hb[data-p=char],.hb[data-p=skill]', p => p.level >= 2, null],
    roll: ['#troll', p => p.level >= 3, () => TOUCH.on ? L2('New: the dodge button. Roll away from big hits.', 'Nou: butonul de eschivă. Ferește-te de loviturile mari.') : L2('New: press Space to roll away from big hits.', 'Nou: apasă Space ca să te ferești de loviturile mari.')],
    quest: ['.hb[data-p=quest],.hb[data-p=help]', p => p.level >= 3, null],
    party: ['#bWorld,#bParty', p => p.level >= 4 || NET.on(), () => L2('New: play with friends. Online and Party are at the top.', 'Nou: joacă cu prietenii. Butoanele Online și Party sunt sus.')],
    daily: ['#bDailyWin', p => p.level >= 5, () => L2('New: daily gifts and missions, at the top.', 'Nou: daruri și misiuni zilnice, sus.')],
    pad: ['.tbtn.ed,.tbtn.sw', p => p.level >= 6 || SKB.acts(p).length >= 4, null],
  },
  gear(p) { return p.inv.items.some(e => QOL.ORDER[BASES[e.it.base].slot] !== undefined); },
  on(p) { return !!(p && p.ez); },
};
// ---------- 1. buttons ----------
EZ.buttons = function (p) {
  const c = document.body.classList;
  for (const k in EZ.BTN) { const B = EZ.BTN[k]; let hide = false;
    if (EZ.on(p) && !inTitle) { if (!p.ez.btn[k] && B[1](p)) { p.ez.btn[k] = 1; if (!EZ.all) { EZ.fresh(B[0]); if (B[2] && p.tut >= 0) EZ.queue('b_' + k, B[2], B[0]); } } hide = !p.ez.btn[k] && !EZ.all; }
    if (c.contains('ezh-' + k) !== hide) c.toggle('ezh-' + k, hide); }
};
EZ.fresh = sel => { document.querySelectorAll(sel).forEach(e => { e.classList.add('eznew'); setTimeout(() => e.classList.remove('eznew'), 7000); }); };
// ---------- 2a. what to do next ----------
EZ.ADJ = { town: ['wild'], wild: ['town', 'oss1', 'chapel'], chapel: ['wild'], oss1: ['wild', 'oss2'], oss2: ['oss1', 'sanctum'], sanctum: ['oss2'] };
EZ.route = function (a, b) { // zones from a to b, both included
  if (!EZ.ADJ[a] || !EZ.ADJ[b]) return null; const from = { [a]: a }, q = [a]; while (q.length) { const c = q.shift(); if (c === b) break; for (const n of EZ.ADJ[c]) if (!from[n]) { from[n] = c; q.push(n); } }
  const r = [b]; while (r[0] !== a) r.unshift(from[r[0]]); return r; };
EZ.goal = function (p) {
  const q = p.quests, z = G.zone.id; if (!EZ.ADJ[z] || (p.difficulty || 0) > 0) return null;
  const elder = back => ({ zone: 'town', elder: true, txt: back && z !== 'town' ? L2('Go back to Elder Corvin', 'Întoarce-te la Elder Corvin') : L2('Speak with Elder Corvin', 'Vorbește cu Elder Corvin') });
  if ((!p.ez.talk && z === 'town' && p.level < 2) || q.embers === 2) return elder(q.embers === 2);
  if ((q.embers || 0) < 2) return { zone: 'wild', tag: 'skarrow', txt: L2('Slay Skarrow', 'Învinge-l pe Skarrow') };
  if (q.choir === 1) return { zone: 'oss2', txt: L2('Go down to Ossuary, second depth', 'Coboară în Ossuary, nivelul 2') };
  if ((q.choir || 0) < 3) return elder(q.choir === 2);
  if (q.matriarch === 1) return { zone: 'sanctum', tag: 'boss', txt: L2('Slay Vharra', 'Învinge-o pe Vharra') };
  if ((q.matriarch || 0) < 3) return elder(q.matriarch === 2);
  return null;
};
// where the arrow leads inside this zone: { x, z, txt? } or null
EZ.target = function (p, g) {
  const Z = G.zone, z = Z.id, at = o => o ? { x: o.x, z: o.z } : null;
  if (z === g.zone) {
    if (g.elder) return at(Z.npcs.find(n => n.role === 'elder'));
    if (g.tag) { const m = Z.monsters.find(m => m.tag === g.tag && !m.dead); if (m) return at(m); const P = ((Z.spec && Z.spec.packs) || []).find(P => g.tag === 'boss' ? P.boss : P[g.tag]); return at(P); }
    return null;
  }
  const r = EZ.route(z, g.zone); if (!r) return null; const left = r.length - 1; let pt = null;
  if (G.portal) { const inTown = G.portal.tobj && z === (G.portal.home || 'town'), here = G.portal.zone === z; const o = inTown ? G.portal.tobj : here ? G.portal.obj : null, to = inTown ? G.portal.zone : 'town'; const n = o && EZ.route(to, g.zone); if (n && n.length - 1 < left) pt = { ...at(o), txt: L2('Step into the rift', 'Intră în portal'), d: n.length - 1 }; }
  const w = Z.objects.find(o => o.k === 'waypoint'); if (w && left > 1 && !(g.elder && EZ.canPortal(p))) { let best = null, bd = pt ? pt.d : left - 1; for (const k of p.wps) { if (k === z || !EZ.ADJ[k]) continue; const d = EZ.route(k, g.zone).length - 1; if (d < bd) { bd = d; best = k; } } if (best) return { x: w.x, z: w.z, txt: L2(`Use the wayshrine to ${ZONES[best].name}`, `Folosește wayshrine-ul spre ${ZONES[best].name}`) + (best === 'oss2' ? ' II' : '') }; }
  if (pt) return pt;
  return at(Z.objects.find(o => o.k === 'exit' && o.to === r[1]));
};
EZ.canPortal = p => !ZONES[G.zone.id].safe && !(G.portal && G.portal.zone === G.zone.id) && p.inv.items.some(e => e.it.base === 'scroll');
EZ.objective = function (p) {
  let el = $('#ezobj'); if (!el) { el = document.createElement('div'); el.id = 'ezobj'; el.hidden = true; $('#app').appendChild(el); el.addEventListener('click', e => { if (!e.target.closest('[data-ez]') || !G.player) return; AudioSys.play('click'); if (useScroll()) EZ.path = null; EZ.tick = 0; }); }
  const show = EZ.on(p) && EZ.guide && !inTitle && !p.dead && !(TOUCH.on && UI.anyLeft()); const g = show && G.zone ? EZ.goal(p) : null; EZ.obj = null;
  if (g) { const t = EZ.target(p, g); EZ.obj = { t, g }; const port = g.elder && G.zone.id !== 'town' && !(t && t.txt) && EZ.canPortal(p);
    const h = `<i></i><span>${esc((t && t.txt) || g.txt)}</span>${port ? `<button class="btn" data-ez="portal">${L2('Rift to town', 'Portal spre oraș')}</button>` : ''}`; if (el._h !== h) { el._h = h; el.innerHTML = h; } }
  if (el.hidden !== !g) { el.hidden = !g; document.body.classList.toggle('ezobj', !!g); }
};
// ---------- 2b. the arrow ----------
EZ.mesh = function () {
  const s = new THREE.Shape(); s.moveTo(0, 0.62); s.lineTo(0.5, -0.12); s.lineTo(0.19, -0.02); s.lineTo(0.13, -0.6); s.lineTo(-0.13, -0.6); s.lineTo(-0.19, -0.02); s.lineTo(-0.5, -0.12); s.closePath();
  const g = new THREE.Group(), geom = new THREE.ShapeGeometry(s).rotateX(Math.PI / 2); // tip points to +z
  const mk = (col, k, y, o) => { const m = new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.scale.setScalar(k); m.position.y = y; m.renderOrder = 6 + y; g.add(m); return m; };
  mk(0x140a02, 1.28, 0.1, 0.75); mk(0xffc646, 1, 0.12, 0.95); return g;
};
EZ.aim = function (p, dt) {
  const T_ = EZ.obj && EZ.obj.t; let A = EZ.arrow; const d = T_ ? Math.hypot(T_.x - p.x, T_.z - p.z) : 0;
  if (!T_ || d < 2.6) { if (A) A.visible = false; return; }
  EZ.pathT -= dt; const key = G.zone.id + '|' + Math.round(T_.x / 2) + '|' + Math.round(T_.z / 2);
  if (!EZ.path || EZ.pathT <= 0 || key !== EZ.pathKey) { EZ.pathKey = key; EZ.pathT = 2.5; EZ.path = findPath(p.x, p.z, T_.x, T_.z, 14000) || [[T_.x, T_.z]]; }
  while (EZ.path.length > 1 && Math.hypot(EZ.path[0][0] - p.x, EZ.path[0][1] - p.z) < 2.2) EZ.path.shift();
  if (!A) { A = EZ.arrow = EZ.mesh(); } if (A.parent !== scene) scene.add(A); const q = EZ.path[0], a = Math.atan2(q[0] - p.x, q[1] - p.z);
  A.visible = true; A.rotation.y = EZ.a === undefined ? a : angleLerp(A.rotation.y, a, Math.min(1, dt * 9)); EZ.a = a; const r = 1.9 + Math.sin(G.time * 4) * 0.14; A.position.set(p.x + Math.sin(A.rotation.y) * r, 0.05, p.z + Math.cos(A.rotation.y) * r);
};
// ---------- 2c. tips: one short line, only when it matters ----------
const tch = (a, b) => TOUCH.on ? a : b;
EZ.TIPS = [ // id, when, text, done, [highlight], [seconds]
  ['move', () => true, () => tch(L2('Drag the stick to walk. Follow the golden arrow.', 'Trage de joystick ca să mergi. Urmează săgeata aurie.'), L2('Click the ground to walk. Follow the golden arrow.', 'Dă click pe jos ca să mergi. Urmează săgeata aurie.')), (p, s) => Math.hypot(p.x - s.x, p.z - s.z) > 2.5, '#tjoy', 60],
  ['heal', p => p.life < p.S.maxLife * 0.45 && p.belt.some(b => b.length), () => L2('Low life! Drink a red potion.', 'Viață puțină! Bea o poțiune roșie.') + tch('', L2(' Keys 1-4.', ' Tastele 1-4.')), p => p.hot.length > 0 || p.life > p.S.maxLife * 0.8, '#belt', 8],
  ['fight', p => EZ.near(p, 13), () => tch(L2('Hold the big button to attack.', 'Ține apăsat butonul mare ca să ataci.'), L2('Click a monster to attack it.', 'Dă click pe un monstru ca să-l ataci.')), p => p.kills >= 1, '#tpad .big', 25],
  ['skill', p => p.kills >= 2 && EZ.near(p, 13) && p.binds.R !== 'attack' && canUseSkill(p, p.binds.R, true), p => tch(L2('The small button uses your skill: ', 'Butonul mic folosește abilitatea ta: '), L2('Right-click uses your skill: ', 'Click dreapta folosește abilitatea ta: ')) + SKILLS[p.binds.R].name + '.', () => EZ.f.cast, '#tpad .s0,#skR', 14],
  ['loot', p => G.zone.loot.some(l => l.it && !l.hidden && Math.hypot(l.x - p.x, l.z - p.z) < 9), () => tch(L2('Tap an item on the ground to pick it up.', 'Atinge un obiect de pe jos ca să-l iei.'), L2('Click an item on the ground to pick it up.', 'Dă click pe un obiect de pe jos ca să-l iei.')), (p, s) => p.inv.items.length > s.inv || !G.zone.loot.some(l => l.it && !l.hidden), null, 14],
  ['bag', p => EZ.gear(p) && !EZ.near(p, 9), () => L2('New gear! Open your bag and put it on. ▲ means better.', 'Echipament nou! Deschide geanta și pune-l. ▲ înseamnă mai bun.'), () => UI.open_.inv, '.hb[data-p=inv]', 20],
  ['points', p => p.level >= 2 && p.statPts + p.skillPts > 0 && !EZ.near(p, 9), () => L2('Level up! You have points to spend.', 'Ai crescut în nivel! Ai puncte de pus.') + `<button class="btn" data-tut="auto">${L2('Spend them for me', 'Pune-le automat')}</button>`, p => p.statPts + p.skillPts === 0, '.hb[data-p=char],.hb[data-p=skill]', 25],
];
EZ.near = (p, r) => G.zone.monsters.some(m => !m.dead && !m.ally && !m.thrall && Math.hypot(m.x - p.x, m.z - p.z) < r);
EZ.q = []; EZ.queue = (id, t, hi) => { if (!EZ.q.some(q => q[0] === id)) EZ.q.push([id, () => true, t, () => false, hi, 7]); };
EZ.endTip = p => { if (EZ.tip) p.ez.seen[EZ.tip[0]] = 1; EZ.tip = null; EZ.gap = 1.2; tutBox().hidden = true; document.querySelectorAll('.ezhi').forEach(e => e.classList.remove('ezhi')); };
updateTutorial = function (dt) {
  const p = G.player, b = tutBox(); if (!p || !G.zone || inTitle || !(p.tut >= 0) || !EZ.on(p)) { if (!b.hidden) b.hidden = true; EZ.tip = null; return; }
  if (p.level >= 7 && !EZ.tip && !EZ.q.length) { p.tut = -1; return; }
  if (!EZ.tip) { EZ.gap -= dt; if (EZ.gap > 0 || p.dead) return; const T_ = EZ.TIPS.find(t => !p.ez.seen[t[0]] && t[1](p)) || EZ.q.shift(); if (!T_) { EZ.gap = 0.3; return; }
    EZ.tip = T_; EZ.tipT = 0; EZ.s = { x: p.x, z: p.z, inv: p.inv.items.length }; b.innerHTML = `<div>${T_[2](p)}</div><button class="tx" data-tut="next" title="${L2('Close', 'Închide')}">×</button>`; }
  const T_ = EZ.tip; EZ.tipT += dt; b.hidden = !!(UI.anyLeft() && TOUCH.on) || G.paused || p.dead;
  if (T_[4]) document.querySelectorAll(T_[4]).forEach(e => { if (!e.classList.contains('ezhi')) e.classList.add('ezhi'); });
  if ((EZ.tipT > 1.2 && T_[3](p, EZ.s)) || EZ.tipT > (T_[5] || 12)) EZ.endTip(p);
};
tutAdvance = function (p) { EZ.endTip(p); };
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-tut="auto"]') && G.player) { EZ.spend(G.player); } }, true);
startCast = wrap(startCast, function (orig, p, id, ...a) { const r = orig(p, id, ...a); if (r && p === G.player && id !== 'attack') EZ.f.cast = 1; return r; });
startAttack = wrap(startAttack, function (orig, p, t, id, ...a) { if (p === G.player && id && id !== 'attack') EZ.f.cast = 1; return orig(p, t, id, ...a); });
// points spent for the player: attributes by class, skills lowest open row first, then the first skill
EZ.PLAN = { warden: ['str', 'vit', 'str', 'vit', 'dex'], emberwitch: ['ene', 'vit', 'ene', 'vit', 'ene'], bonebinder: ['ene', 'vit', 'vit', 'ene', 'vit'], tidecaller: ['str', 'vit', 'ene', 'vit', 'dex'] };
EZ.spend = function (p) {
  const P = EZ.PLAN[p.cls] || EZ.PLAN.warden; let i = 0; while (p.statPts > 0) { p.attr[P[i++ % P.length]]++; p.statPts--; }
  const ids = Object.keys(SKILLS).filter(k => SKILLS[k].cls === p.cls); let n = 0;
  while (p.skillPts > 0 && n++ < 60) { const can = ids.filter(k => UI.canLearn(k)); if (!can.length) break; const fresh = can.filter(k => !p.skills[k] && SKILLS[k].type === 'active').sort((a, b) => SKILLS[a].row - SKILLS[b].row)[0], first = CLASSES[p.cls].first;
    const id = fresh || (can.includes(first) ? first : can[0]); p.skills[id] = (p.skills[id] || 0) + 1; p.skillPts--; if (p.skills[id] === 1 && SKILLS[id].type === 'active') { const f = [1, 2, 3, 4, 5, 6, 7, 8].find(k => !p.binds.F[k]); if (f) p.binds.F[f] = id; } }
  recalc(p); AudioSys.play('level', 0.4); UI.dirty = true; if (p.tut >= 0 && EZ.tip) EZ.endTip(p); saveGame();
};
UI.renderChar = wrap(UI.renderChar, function (orig, ...a) { const r = orig.apply(this, a); try { const p = G.player, h = $('#pChar .sec'); if (h && p.statPts > 0 && p.level < 15) { h.insertAdjacentHTML('afterend', `<button class="btn ezauto">${L2('Spend points for me', 'Pune punctele automat')}</button>`); $('#pChar .ezauto').onclick = () => EZ.spend(p); } } catch (e) { } return r; });
// Act I quests come one at a time: the next one waits until the last one is done
UI.dialog = wrap(UI.dialog, function (orig, n) {
  const p = G.player, q = p && p.quests; if (!EZ.on(p) || n.role !== 'elder' || (n.act || 1) !== 1) return orig.call(this, n); p.ez.talk = 1; const hold = [];
  const keep = (id, prev) => { if (!q[id] && (q[prev] || 0) < 2) { q[id] = -1; hold.push(id); } }; keep('choir', 'embers'); keep('matriarch', 'choir'); keep('vespers', 'choir');
  const back = () => { for (const id of hold) if (q[id] === -1) q[id] = 0; hold.length = 0; };
  const sv = saveGame; let r; try { saveGame = () => { back(); return sv(); }; r = orig.call(this, n); } finally { saveGame = sv; back(); } EZ.tick = 0; return r;
});
changeZone = wrap(changeZone, function (orig, id, ...a) { const p = G.player; if (EZ.on(p) && id === 'oss2' && !p.quests.choir) p.quests.choir = 1; EZ.path = null; const r = orig(id, ...a); EZ.tick = 0; return r; });
// ---------- 3. gentler first levels ----------
const EZB = { until: 6, life: 0.2, dmg: 0.4, elite: 0.7, noLoss: 6 };
monsterStats = wrap(monsterStats, function (orig, kind, lvl) {
  const s = orig(kind, lvl), p = G.player; if (!p || (p.difficulty || 0) > 0 || G.rift || lvl >= EZB.until || (MONSTERS[kind] && MONSTERS[kind].boss)) return s;
  const k = (EZB.until - lvl) / (EZB.until - 1); s.life = Math.max(1, Math.round(s.life * (1 - EZB.life * k))); s.dmg = s.dmg.map(v => Math.max(1, Math.round(v * (1 - EZB.dmg * k)))); return s;
});
// champions and named foes of those levels keep their affixes but not the full extra punch
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o, ...a) {
  const m = orig(z, kind, x, y, lvl, o, ...a), p = G.player; if (!m || !p || m.boss || !(m.champ || m.unique) || (p.difficulty || 0) > 0 || G.rift || lvl >= EZB.until) return m;
  m.life = m.maxLife = Math.round(m.maxLife * EZB.elite); m.dmg = m.dmg.map(v => Math.max(1, Math.round(v * EZB.elite))); return m;
});
respawn = wrap(respawn, function (orig, ...a) { const p = G.player, free = p && p.level < EZB.noLoss && !(p.difficulty > 0), g = p && p.gold; if (free) p.gold = 0; try { return orig(...a); } finally { if (free) { p.gold = g; saveGame(); } } });
playerDie = wrap(playerDie, function (orig, ...a) { const r = orig(...a); try { const p = G.player, d = $('#death > div'); if (d && !p.hardcore) d.textContent = p.level < EZB.noLoss && !(p.difficulty > 0) ? L2('The Wardens carry you back to the fire. You lose nothing.', 'Gardienii te duc înapoi la foc. Nu pierzi nimic.') : 'The Wardens drag you back to the fire. Some of your coin is lost in the mire.'; } catch (e) { } return r; });
// the first legendary: after 25 kills, or 8 minutes outside town once something has died
EZ.GIFT = { warden: ['cu_hearthsworn'], emberwitch: ['cu_tinderbrand'], bonebinder: ['cu_ribcrook'], tidecaller: ['cu_driftwood', CLASSES.tidecaller.start[0]] };
EZ.gift = function (p) {
  const [id, base] = EZ.GIFT[p.cls] || EZ.GIFT.warden, u = UNIQUES.find(x => x.id === id); if (!u) return null; const it = newItem(base || u.base, { ilvl: Math.max(3, u.lvl) }); makeUnique(it, u); it.reqLvl = 1;
  p.uSeen = p.uSeen || {}; p.uSeen[u.id] = (p.uSeen[u.id] || 0) + 1; let c = null, bd = 9; for (const m of G.zone.monsters) if (m.dead) { const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd) { bd = d; c = m; } }
  spawnLoot(it, c ? c.x : p.x + 1, c ? c.z : p.z + 1, 0, 2); toast(L2('Your first legendary item! Pick it up and put it on.', 'Primul tău obiect legendar! Ia-l și echipează-l.'), '#ffb040'); return it;
};
// ---------- every frame ----------
updateV6 = wrap(updateV6, function (orig, dt) {
  const p = G.player; if (p && p.ez && !p.ez.btn) p.ez = { seen: {}, btn: {}, t: 0, ...p.ez }; orig(dt);
  try { if (!p || !G.zone || inTitle) return; EZ.tick -= dt; if (EZ.tick <= 0) { EZ.tick = 0.25; EZ.buttons(p); EZ.objective(p); if (EZ.arrow && !EZ.obj) EZ.arrow.visible = false; }
    if (!EZ.on(p)) return; if (EZ.obj) EZ.aim(p, dt);
    if (!p.ez.leg && !p.dead && !ZONES[G.zone.id].safe && G.zone.id !== 'rift') { p.ez.t += dt; if (p.kills >= 25 || (p.kills > 0 && p.ez.t > 480)) { p.ez.leg = 1; EZ.gift(p); saveGame(); } } } catch (e) { console.warn('start', e); }
});
updateAchievements = wrap(updateAchievements, function (orig, dt) { const p = G.player; if (EZ.on(p) && p.tut >= 0 && p.level < 3) return; return orig(dt); });
// side goals and distant events stay quiet until level 4: one thing at a time
toast = wrap(toast, function (orig, msg, ...a) { const p = G.player; if (EZ.on(p) && !inTitle && p.level < 4 && !EZ.all && /^Something stirs here|^Ceva se mișcă|: \d+ (of|din) \d+\.?$/.test(msg)) return; return orig(msg, ...a); });
savePlayer = wrap(savePlayer, function (orig, p, ...a) { const o = orig(p, ...a); if (p.ez) o.ez = p.ez; return o; });
beginGame = wrap(beginGame, function (orig, p) { EZ.tip = null; EZ.q = []; EZ.f = {}; EZ.gap = 0.4; EZ.path = null; EZ.tick = 0; tutBox().hidden = true; return orig(p); });
showTitle = wrap(showTitle, function (orig, ...a) { const r = orig(...a); for (const k in EZ.BTN) document.body.classList.remove('ezh-' + k); document.body.classList.remove('ezobj'); const o = $('#ezobj'); if (o) o.hidden = true; if (EZ.arrow) EZ.arrow.visible = false; EZ.adv(false); return r; });
// ---------- 4. create screen ----------
EZ.adv = function (open) {
  let b = $('#bAdv'); const f = $('#title .tform'); if (!f) return;
  if (!b) { b = document.createElement('button'); b.id = 'bAdv'; b.className = 'advb'; f.after(b); b.onclick = () => { AudioSys.init(); AudioSys.play('click'); EZ.adv(!document.body.classList.contains('advopt')); };
    const l = document.createElement('label'); l.className = 'hcl'; l.innerHTML = '<input type="checkbox" id="tipsChk"> <span></span>'; b.after(l); }
  if (!open) { const t = $('#tipsChk'); if (!document.body.classList.contains('advopt')) t.checked = !rosterGet().tutDone; }
  document.body.classList.toggle('advopt', open); $('#tipsChk + span').textContent = L2('Beginner tips', 'Sfaturi pentru începători');
  const on = []; if (!open) { if ($('#hcChk').checked) on.push('Hardcore'); if ($('#seasonChk').checked) on.push(L2('Seasonal', 'Sezon')); } b.textContent = L2('Advanced options', 'Opțiuni avansate') + (on.length ? ': ' + on.join(', ') : '') + (open ? ' ▴' : ' ▾');
};
EZ.newHero = p => { p.ez = { seen: {}, btn: {}, t: 0 }; const t = $('#tipsChk'); p.tut = t && t.checked ? 0 : -1; };
// ---------- menu switches ----------
boot = wrap(boot, async function (orig, data) { const r = await orig(data);
  try { const sec = [...document.querySelectorAll('#menu .msec')].find(s => s.querySelector('h3')?.textContent.match(/Gameplay|Joc/)); const add = (id, txt, on, fn) => { const l = document.createElement('label'); l.className = 'vol'; l.innerHTML = `<input type="checkbox" id="${id}"${on ? ' checked' : ''} style="flex:0"><span>${txt}</span>`; sec.insertBefore(l, sec.children[1] || null); l.querySelector('input').onchange = e => fn(e.target.checked); };
    if (sec && !$('#allBtnChk')) { add('allBtnChk', 'Show all buttons from the start', EZ.all, v => { EZ.all = v; lsSet('hollowmarch_allbtn', v ? '1' : '0'); EZ.tick = 0; if (G.player && !inTitle) EZ.buttons(G.player); }); add('guideChk', 'Guide arrow for new heroes', EZ.guide, v => { EZ.guide = v; lsSet('hollowmarch_guide', v ? '1' : '0'); EZ.tick = 0; }); } } catch (e) { console.warn('start menu', e); }
  return r; });
try { LANGX.map.set('Show all buttons from the start', 'Arată toate butoanele de la început'); LANGX.map.set('Guide arrow for new heroes', 'Săgeată de ghidaj pentru eroii noi'); } catch (e) { }
{ const st = document.createElement('style'); st.id = 'ezcss'; st.textContent = Object.entries(EZ.BTN).map(([k, B]) => B[0].split(',').map(s => `body.ezh-${k} ${s}`).join(',') + '{display:none!important}').join('\n') + `
#ezobj{position:absolute;left:calc(10px + env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px));z-index:7;display:flex;align-items:center;gap:8px;max-width:min(400px,calc(50% - 178px));box-sizing:border-box;padding:6px 12px 6px 9px;background:linear-gradient(90deg,rgba(12,8,5,.88),rgba(12,8,5,.6));border-left:3px solid #ffc646;color:#ffe7b0;font:600 15px/1.25 'Alegreya Sans',sans-serif;text-shadow:0 1px 2px #000;pointer-events:none}
#ezobj[hidden]{display:none}#ezobj i{flex:0 0 auto;width:0;height:0;border:6px solid transparent;border-left:9px solid #ffc646;border-right:0}#ezobj .btn{pointer-events:auto;padding:7px 12px;font-size:13px;white-space:nowrap}
body.ezobj #diffBadge{display:none}body.ezobj #partyHud{top:116px}
#tut{left:calc(10px + env(safe-area-inset-left,0px));right:auto;bottom:auto;top:calc(10px + env(safe-area-inset-top,0px));transform:none;width:auto;max-width:min(340px,calc(50% - 178px));box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:9px 6px 9px 14px;font-size:15px;line-height:1.3;text-align:left}
body.ezobj #tut{top:calc(58px + env(safe-area-inset-top,0px))}#tut[hidden]{display:none}#tut .btn{display:block;margin-top:7px}
#tut .tx{flex:0 0 auto;width:34px;height:34px;border:0;background:none;color:#c9b48a;font:700 20px sans-serif;cursor:pointer}
.ezhi,.eznew{animation:ezpulse 1s ease-in-out infinite alternate!important}@keyframes ezpulse{from{box-shadow:0 0 0 1px #ffc646,0 0 4px #ffc646}to{box-shadow:0 0 0 3px #ffd76a,0 0 20px 4px #ffb020}}
.ezauto{display:block;margin:6px auto 8px}
.advb{display:none;margin:4px auto;padding:8px 14px;border:0;background:none;color:#cdb88e;font:600 14px 'Alegreya Sans',sans-serif;text-shadow:0 1px 3px #000;cursor:pointer}body.creating .advb{display:block}body.creating:not(.advopt) .hcl{display:none!important}body.creating.advopt .hcl,body.advopt .advb{background:rgba(8,6,5,.88);padding:5px 12px;margin-top:2px;margin-bottom:2px;opacity:1}`; document.head.appendChild(st); }
window.__EZ = Object.assign(EZ, { EZB, stats: (...a) => monsterStats(...a), die: () => playerDie(), respawn: () => respawn(), hit: (...a) => damagePlayer(...a), meets: it => meetsReq(it), start: () => startNew() });
