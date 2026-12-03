// ===================== v82: class balance pass =====================
// A sim (test115: every class with a typical build, rare gear in every slot, at levels 10/20/30) showed:
// - the Warden's damage stayed flat (about 60 per second at level 30, casters 450-670), because weapon damage grows
//   far slower than spell damage; it now gains extra damage with level (x1.15 at 10, x1.6 at 20, x2.35 at 30);
// - the Emberwitch and Bonebinder had very little life (Emberwitch under 300 at level 30) and died in a second when a
//   pack reached them; both now gain life per level and per Vitality like the Tidecaller.
const CBAL = {
  wardenK(L) { return 1 + 0.0015 * L * L; },
  LIFE: { emberwitch: { life: 44, lifeLvl: 2, lifeVit: 3 }, bonebinder: { life: 48, lifeLvl: 2, lifeVit: 3 } },
};
for (const [c, v] of Object.entries(CBAL.LIFE)) if (CLASSES[c]) Object.assign(CLASSES[c], v);
damageMonster = wrap(damageMonster, function (orig, m, pkt, src, ...a) {
  try { const p = G.player; if (p && src === p && p.cls === 'warden' && pkt) { const k = CBAL.wardenK(p.level); pkt = { ...pkt }; for (const f of ['phys', 'fire', 'cold', 'light', 'magic']) if (pkt[f]) pkt[f] *= k; } } catch (e) { }
  return orig(m, pkt, src, ...a);
});
// the Emberwitch has no minions to stand in front of her: she takes 20% less damage from monsters
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) {
  try { const p = G.player; if (p && p.cls === 'emberwitch' && pkt && src && src.type === 'monster') { pkt = { ...pkt }; for (const f of ['phys', 'fire', 'cold', 'light', 'magic', 'pois']) if (pkt[f]) pkt[f] *= 0.8; } } catch (e) { }
  return orig(pkt, src, ...a);
});
window.__CBAL = CBAL;
