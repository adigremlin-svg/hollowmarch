// ===================== v79: an easier start, and a game that stays hard =====================
// Adrian: the first levels were too hard, and later, with good items, monsters and bosses no longer hurt.
// 1. The v58 early boost (+30% life, +20% damage up to level 16) is removed, and level 1-5 foes lose a little life.
// 2. From level 10 foes gain life and damage with each level (level 30: about +70% life, +60% damage).
// 3. Every hit that lands takes at least a share of your maximum life, so gear can't make you untouchable:
//    3% from a common foe, 4.5% champion, 6% unique or warband leader, 8% boss (more on Smouldering, Blackfire and
//    each Torment). It starts at level 8 and is full from level 18. Resistances still lower it (down to 40%), and
//    evade, wards and guard skills still work. A foe can force it at most every 0.35 s.
try { if (typeof EARLY !== 'undefined') Object.assign(EARLY, { life: 0, dmg: 0, floorLife: 0, floorDmg: 0 }); } catch (e) { }
const BAL2 = {
  lifePer: 0.035, dmgPer: 0.03, from: 10,
  FLOOR: { normal: 0.035, champ: 0.05, unique: 0.07, boss: 0.09 },
  ramp(lv) { if (G.zone && G.zone.id === 'rift') return 1; return Math.max(0, Math.min(1, (lv - 5) / 7)); },
  tier(m) { return m.boss ? 'boss' : m.unique || m.wb ? 'unique' : m.champ ? 'champ' : 'normal'; },
  diffK() { const p = G.player, d = (p && p.difficulty) || 0; return 1 + 0.25 * d + 0.05 * ((p && p.torment) || 0); },
};
monsterStats = wrap(monsterStats, function (orig, kind, lvl) {
  const s = orig(kind, lvl); try {
    const k = Math.max(0, lvl - BAL2.from); if (k) { s.life = Math.round(s.life * (1 + BAL2.lifePer * k)); s.dmg = s.dmg.map(v => Math.round(v * (1 + BAL2.dmgPer * k))); }
    if (lvl <= 5 && !(MONSTERS[kind] && MONSTERS[kind].boss)) s.life = Math.max(1, Math.round(s.life * (0.8 + 0.04 * (lvl - 1))));
  } catch (e) { } return s;
});
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) {
  try {
    const p = G.player; if (!p || p.dead || !src || src.type !== 'monster' || !pkt || !p.S) return orig(pkt, src, ...a);
    const r = BAL2.ramp(p.level); if (r <= 0) return orig(pkt, src, ...a);
    if (src._floorT && G.time - src._floorT < 0.35) return orig(pkt, src, ...a);
    const R = p.S.res, raw = (pkt.phys || 0) + (pkt.fire || 0) + (pkt.cold || 0) + (pkt.light || 0) + (pkt.magic || 0); if (raw <= 0) return orig(pkt, src, ...a);
    const after = (pkt.phys || 0) + (pkt.fire || 0) * (1 - R.fire / 100) + (pkt.cold || 0) * (1 - R.cold / 100) + (pkt.light || 0) * (1 - R.light / 100) + (pkt.magic || 0);
    const mit = Math.max(0.4, Math.min(1, after / raw)), floor = p.S.maxLife * BAL2.FLOOR[BAL2.tier(src)] * r * BAL2.diffK() * mit;
    if (after < floor) { const k = floor / Math.max(0.5, after); pkt = { ...pkt }; for (const f of ['phys', 'fire', 'cold', 'light', 'magic']) if (pkt[f]) pkt[f] *= k; if (!(pkt.phys || pkt.fire || pkt.cold || pkt.light || pkt.magic)) pkt.phys = floor; src._floorT = G.time; }
  } catch (e) { }
  return orig(pkt, src, ...a);
});
// v80 rifts: foes are never below your level (plus half the tier), and each tier adds life and damage
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o, ...a) {
  try { if (z && z.id === 'rift' && G.rift && G.player) { const t = G.rift.tier || 1; lvl = Math.max(lvl, G.player.level + Math.ceil(t / 2)); } } catch (e) { }
  const m = orig(z, kind, x, y, lvl, o, ...a);
  try { if (m && z && z.id === 'rift' && G.rift) { const t = G.rift.tier || 1, kl = 1 + 0.06 * t, kd = 1 + 0.08 * t; m.life = m.maxLife = Math.round(m.maxLife * kl); m.dmg = m.dmg.map(v => Math.round(v * kd)); m.ar = Math.round(m.ar * (1 + 0.04 * t)); } } catch (e) { }
  return m;
});
// v80: a small rift bar in the top-left corner (tier, kills, time), out of the way of the fight
UI.update = wrap(UI.update, function (orig, ...a) {
  const r = orig.apply(this, a);
  try { const rb = $('#riftbar'), R = G.rift; if (rb && !rb.hidden && R) { const k = R.need ? Math.min(1, R.kills / R.need) : 0, tr = s => LANGX.tr(s);
      const st = R.done ? tr('Sealed') : R.guardian ? tr('Guardian!') : `${R.kills}/${R.need}`, tm = fmtTime(R.done ? R.secs : G.time - R.t0);
      const h = `<b>T${R.tier}</b> ${st}<span class="rt">${tm}</span><div class="pb"><i style="width:${R.guardian || R.done ? 100 : k * 100}%"></i></div>`; if (rb._mini !== h || !rb.querySelector('.rt')) { rb._mini = h; rb.innerHTML = h; } rb.classList.add('mini'); } } catch (e) { }
  return r;
});
{ const st = document.createElement('style'); st.textContent = `#riftbar.mini{left:calc(8px + env(safe-area-inset-left,0px));top:calc(8px + env(safe-area-inset-top,0px));transform:none;padding:3px 8px;font:600 12px 'Alegreya Sans',sans-serif;min-width:120px;max-width:180px;text-align:left;border-radius:4px}#riftbar.mini .rt{float:right;color:#fff;margin-left:8px}#riftbar.mini .pb{height:3px;margin-top:3px}`; document.head.appendChild(st); }
try { for (const [a, b] of [['Sealed', 'Sigilat'], ['Guardian!', 'Gardianul!']]) LANGX.map.set(a, b); } catch (e) { }
// v81: minions no longer soak every foe. Ranged foes, casters, champions, uniques and bosses go for the hero, and so does
// about a third of the rest ("hunters"), as long as the hero is within 12 units. A golem still taunts what is next to it.
pickTarget = wrap(pickTarget, function (orig, m) {
  const r = orig(m); try { const p = G.player, t = r && r[0]; if (!t || t === p || p.dead || t.golem) return r;
    if (m.hunter === undefined) m.hunter = Math.random() < 0.35; const pick = m.boss || m.unique || m.champ || m.wb || m.hunter || (m.D && m.D.ai && m.D.ai !== 'melee');
    if (pick) { const d = Math.hypot(p.x - m.x, p.z - m.z); if (d < 12) return [p, d]; } } catch (e) { } return r;
});
try { for (const [a, b] of [['From level 10, on any difficulty. Each step: +50% monster life, +18% monster damage, +35% experience, +12% magic find, better and rarer items.', 'De la nivelul 10, pe orice dificultate. Fiecare treaptă: +50% viață monștri, +18% damage monștri, +35% experiență, +12% magic find, iteme mai bune și mai rare.'], ['New foes will be far deadlier.', 'Monștrii noi vor fi mult mai periculoși.']]) LANGX.map.set(a, b); } catch (e) { }
window.__BAL2 = BAL2; BAL2.hit = (pkt, src) => damagePlayer(pkt, src);
try { if (window.__DATA) window.__DATA.BASES = BASES; } catch (e) { }
BAL2.pick = m => pickTarget(m);
