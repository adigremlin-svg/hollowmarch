// ===================== v71: houses in the towns, v138: modelled for Hollowmarch in Blender =====================
// The five canvas tents of the first town, and the houses that return as the realm is saved (v111), become buildings on
// the same footprint: a tavern, two homes, a chapel and a watchtower in the town's own style, facing the town fire.
// Collision is unchanged: the tents already blocked a 3x3 patch of tiles. The models are drawn by TH (j113_towns3d.js).
const HOUSES = {
  SET: ['tavern', 'home_a', 'church', 'home_b', 'watch'], TOWN: { town: 'a', saltreach: 'b', stillhold: 'c', emberfall: 'd', lastlight: 'e' }, FIT: 6.3,
  // the tents of a town, in the order genTown placed them, are tagged with the building that replaces them
  plan(z) { if (!this.TOWN[z.id]) return; let i = 0; for (const d of z.spec.decor) if (d.k === 'tent') d.house = this.SET[i++ % this.SET.length]; },
  // tents turned into the same records the town layouts use, so every house is drawn and instanced in one place
  models(z) { const t = this.TOWN[z._tw || z.id], c = tw(22), out = []; if (!t) return out;
    for (const d of z.spec.decor) { if (d.k !== 'tent' || !d.house) continue; const n = { home_A: 'home_a', home_B: 'home_b', watchtower: 'watch' }[d.house] || d.house; if (n === 'well') { out.push({ m: 'well', x: d.x, z: d.z, rot: 0, s: 1 }); continue; }
      const m = t + '_' + n, f = TWN.dimOf(m); if (f) out.push({ m, x: d.x, z: d.z, rot: Math.atan2(c - d.x, c - d.z), s: Math.min(1, this.FIT / Math.max(f[0], f[1])) }); } return out; },
};
generateZone = wrap(generateZone, function (orig, id) { const z = orig(id); try { HOUSES.plan(z); } catch (e) { console.warn('houses plan', e); } return z; });
buildProp = wrap(buildProp, function (orig, k, d) { const p = orig(k, d); if (k === 'tent' && d && d.house && p && typeof TH !== 'undefined' && TH.on) p.visible = false; return p; });
window.__HS = HOUSES;
