// ===================== v85: a sleeping map keeper no longer freezes your monsters =====================
// Online, the first hero on a map "keeps" it: their game runs the monsters and everyone else sees copies. If the
// keeper's phone went to the background (or their tab stopped), the copies stopped attacking, so on another device
// nothing could hurt you. Now:
// - a keeper that goes to the background hands the map back at once;
// - if no update comes from the keeper for 2.5 s, your copies become your own monsters again and that keeper is
//   skipped for a minute.
const NSTALE = { bad: {}, GAP: 2500, SKIP: 60000 };
netGuestSnap = wrap(netGuestSnap, function (orig, d) { NET.lastSnap = performance.now(); return orig(d); });
netJoinAuto = wrap(netJoinAuto, function (orig, ...a) { NET.lastSnap = performance.now() + 4000; return orig(...a); });
netAuth = wrap(netAuth, function (orig, au, myId) {
  try { if (au && au !== myId && NSTALE.bad[au] && performance.now() - NSTALE.bad[au] < NSTALE.SKIP) au = ''; } catch (e) { }
  return orig(au, myId);
});
simStep = wrap(simStep, function (orig, dt) {
  const r = orig(dt);
  try { if (NET.auto && NET.guest() && NET.lastSnap && performance.now() - NET.lastSnap > NSTALE.GAP) { NSTALE.bad[NET.authId] = performance.now(); console.info('keeper silent, taking over', NET.authId); netPromote(); } } catch (e) { }
  return r;
});
document.addEventListener('visibilitychange', () => { try { if (document.hidden && NET.auto) netQuit(); } catch (e) { } });
window.__NSTALE = NSTALE;
