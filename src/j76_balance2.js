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
  FLOOR: { normal: 0.03, champ: 0.045, unique: 0.06, boss: 0.08 },
  ramp(lv) { return Math.max(0, Math.min(1, (lv - 8) / 10)); },
  tier(m) { return m.boss ? 'boss' : m.unique || m.wb ? 'unique' : m.champ ? 'champ' : 'normal'; },
  diffK() { const p = G.player, d = (p && p.difficulty) || 0; return 1 + 0.25 * d + (d === 2 ? 0.05 * ((p && p.torment) || 0) : 0); },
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
window.__BAL2 = BAL2; BAL2.hit = (pkt, src) => damagePlayer(pkt, src);
