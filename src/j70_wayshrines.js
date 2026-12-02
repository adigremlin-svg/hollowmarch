// ===================== v74: wayshrines are never lost =====================
// 1. Walking past a wayshrine attunes it (within 5 units), so you no longer have to stop and tap it.
// 2. When two copies of a hero meet (this device and the cloud, or two devices), the attuned wayshrines of both are
//    kept, even when the newer copy is the one that missed some.
const WSH = {
  t: 0,
  tick(dt) {
    if ((this.t -= dt) > 0) return; this.t = 0.25; const p = G.player, z = G.zone; if (!p || !z || p.dead || !z.objects || !p.wps) return;
    if (p.wps.includes(z.id)) return; const w = z.objects.find(o => o.k === 'waypoint'); if (!w || Math.hypot(w.x - p.x, w.z - p.z) > 5) return;
    p.wps.push(z.id); toast('Wayshrine attuned.', '#8ab8ff'); AudioSys.play('shrine'); FX.ring(w.x, w.z, 0x5a9aff, 3, 0.8); UI.dirty = true; saveGame();
  },
  union(a, b) { try { const x = JSON.parse(a), y = JSON.parse(b); const w = [...new Set([...(x.player.wps || []), ...(y.player.wps || [])])]; if (w.length === (x.player.wps || []).length) return a; x.player.wps = w; return JSON.stringify(x); } catch (e) { return a; } },
};
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { WSH.tick(dt); } catch (e) { } return r; });
rosterMerge = wrap(rosterMerge, function (orig, a, b) {
  const out = orig(a, b);
  try { for (const id of Object.keys(out.chars || {})) { const x = (a.chars || {})[id], y = (b.chars || {})[id]; if (x && y) out.chars[id] = WSH.union(out.chars[id], out.chars[id] === x ? y : x); } } catch (e) { console.warn('wps merge', e); }
  return out;
});
window.__WSH = WSH;
