// ===================== v73: continue where you left off =====================
// Loading a hero no longer always starts at Cinderwatch. Every save keeps the zone and spot (p.lastPos), and the hero
// comes back there: in a wild zone or a dungeon level at the same spot; in a town at its fire; from a boss lair or a
// rift (whose fight is gone) at that act's town. Old saves without a spot use the zone's wayshrine or entrance.
const RESUME = {
  pend: null,
  // v84 (Adrian): always come back in the town of the act you were in, at its fire, never out on the map
  plan(p) {
    const id = p && p.zone, Z = id && ZONES[id]; if (!Z || id === 'town') return null;
    const h = Z.safe ? id : homeOf(id); return !h || h === 'town' ? null : { zone: h, entry: 'start' };
  },
};
// remember the spot with every save (every 30 s, on each zone change and when the page is closed)
saveGame = wrap(saveGame, function (orig) { const p = G.player; try { if (p && G.zone && !inTitle) p.lastPos = { z: G.zone.id, x: Math.round(p.x * 10) / 10, y: Math.round(p.z * 10) / 10 }; } catch (e) { } return orig(); });
// beginGame always opens the town with entry 'start': send a loaded hero to the planned place instead
beginGame = wrap(beginGame, function (orig, p) { try { RESUME.pend = p && p.level > 1 || (p && p.zone && p.zone !== 'town') ? RESUME.plan(p) : null; } catch (e) { RESUME.pend = null; } try { return orig(p); } finally { RESUME.pend = null; } });
changeZone = wrap(changeZone, function (orig, id, entry, opt) {
  const r = RESUME.pend; if (r && id === 'town' && entry === 'start') { RESUME.pend = null; try { return orig(r.zone, r.entry, r.opt); } catch (e) { console.warn('resume', e); return orig(id, entry, opt); } }
  return orig(id, entry, opt);
});
try { if (typeof RO_EXACT !== 'undefined') Object.assign(RO_EXACT, { 'Welcome back. You are where you left off.': 'Bine ai revenit. Ești unde ai rămas.', 'Welcome back to Saltreach.': 'Bine ai revenit în Saltreach.', 'Welcome back to Stillhold.': 'Bine ai revenit în Stillhold.', 'Welcome back to Emberfall.': 'Bine ai revenit în Emberfall.', 'Welcome back to Cinderwatch.': 'Bine ai revenit în Cinderwatch.' }); } catch (e) { }
// v84: save every 10 seconds while playing (and still on every map change, when the app goes to the background or closes)
{ let t10 = 0; simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { if (G.player && !inTitle && !G.player.dead && (t10 += dt) > 10) { t10 = 0; saveGame(); } } catch (e) { } return r; }); }
window.__RES = RESUME;
