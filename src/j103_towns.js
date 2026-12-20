// ===================== v126: every act's town is its own place =====================
// Adrian (2026-12-20): the five towns all used the same round camp with a palisade, recoloured. Now each one has its
// own plan, buildings, props, ground, light, particles and music:
//   Act I   Cinderwatch  a fenland frontier camp at night: palisade ring, barracks, archery range, lumber yard, mud.
//   Act II  Saltreach    a white-stone harbour by day: sea along the south, two piers with boats, a market square,
//                         a stone town wall with its gate in the north, salt heaps, gulls.
//   Act III Stillhold    a walled monastery at dusk: square cloister with a petrified garden, a great abbey, a bell
//                         tower, monks' cells, a graveyard, mist and a stone forest outside the walls.
//   Act IV  Emberfall    a war camp on black rock: a lava river with two stone bridges, a keep, catapult towers,
//                         burned houses being rebuilt, tents, spiked barricades, falling ash.
//   Act V   Lastlight    a snowy spit of land in a frozen sea: the lighthouse at the tip sweeps its beam, roofs
//                         carry snow, boats are frozen into the ice, snow falls.
// Buildings and props: KayKit Medieval Hexagon Pack (CC0, Kay Lousberg), j103_towns_data.js. Everything is
// deterministic from the world seed, so co-op partners and the online town see the same streets.
const TWN = {
  K: 3.4, PK: 4.5, REAL: null, geos: null, loading: null, pending: new Set(),
  IDS: ['town', 'saltreach', 'stillhold', 'emberfall', 'lastlight'],
  // model footprints in model units (width x depth) so collision is known before the models load
  DIM: { blacksmith: [1.29, 1.25], barracks: [1.44, 1.57], archeryrange: [1.67, 1.55], lumbermill: [1.37, 1.19], windmill: [1.13, 0.82], market: [1.8, 1.32], watermill: [1.05, 1.24],
    tower_A: [0.99, 1.15], tower_B: [1.2, 1.38], tower_base: [0.93, 1.11], well: [0.65, 0.75], home_A: [0.8, 0.86], home_B: [0.88, 1.1], church: [1.03, 1.16], tavern: [1.17, 1.33],
    castle: [1.98, 2.26], tower_catapult: [0.93, 1.3], watchtower: [1.0, 1.0], destroyed: [1.54, 1.31], scaffolding: [1.9, 2.11], grain: [1.87, 2.09], stage_A: [1.05, 0.88], stage_B: [1.02, 1.13] },
  NN: { town: ['Bram Ironvein', 'Sister Oriel', 'Elder Corvin', 'Warden Hask', 'Warden Ilsa', 'Sergeant Maddoc'], saltreach: ['Tamsin Glassburn', 'Mother Ilke', 'Harbour-Reeve Odo', 'Ser Coll', 'Ser Wren', 'Captain Ysra Vane'],
    stillhold: ['Brother Anselm', 'Mother Verity', 'Abbot Ravel', 'Brother Kel', 'Sister Maud', 'Warden-Captain Oriane'] },
  EXIT: { town: ['wild', 'To the Gloamfens'], saltreach: ['barrens', 'To the Salt Barrens'], stillhold: ['weald', 'To the Petrified Weald'] },
  // building colour tint per town (the KayKit atlas is muted by HOUSES.mute first)
  TINT: { town: '#8c8278', saltreach: '#e6e2da', stillhold: '#8e9688', emberfall: '#a08878', lastlight: '#b4bcc8' },
  dimOf(m) { const k = m.replace(/^building_/, '').replace(/_(red|blue|green|yellow)$/, ''); return this.DIM[k] || null; },
  gen: {},
};
// ---------------------------------------------------------------- generation helpers
function twnCtx(z, id) {
  const W = z.W, S = z.spec, h = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 100003, 7), r = RNG(G.seed * 7 + 1 + h);
  const C = { z, W, S, r, id, road: new Uint8Array(W * W), keep: [] };
  C.walk = (x, y) => isWalk(z, x, y);
  C.open = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setT(z, x, y, 1); };
  C.keepAt = (x, y, rad = 1.5) => C.keep.push([x, y, rad]);
  C.near = (x, y, m = 1) => C.keep.some(([a, b, rad]) => Math.hypot(a - x, b - y) < rad + m);
  // tiles under a rotated rectangle (world units) centred on world x, y
  C.foot = (x, y, w, d, rot, inf = 0.4) => { const out = [], R = Math.ceil(Math.hypot(w, d) / 2 / T) + 1, cx = wt(x), cy = wt(y), c = Math.cos(rot), s = Math.sin(rot);
    for (let ty = cy - R; ty <= cy + R; ty++) for (let tx = cx - R; tx <= cx + R; tx++) { const dx = tw(tx) - x, dz = tw(ty) - y, lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < w / 2 + inf && Math.abs(lz) < d / 2 + inf) out.push([tx, ty]); }
    if (!out.length) out.push([cx, cy]); return out; };
  C.faceRot = (x, y, f) => f ? Math.atan2(f[0] - x, f[1] - y) : 0;
  // a KayKit building at tile x, y, its door turned toward tile f; o.try: only where it fits
  C.bld = (m, x, y, f, o = {}) => {
    const s = TWN.K * (o.s || 1), dm = TWN.dimOf(m) || [1, 1], X = tw(x), Y = tw(y), rot = o.rot ?? C.faceRot(x, y, f), tiles = C.foot(X, Y, dm[0] * s, dm[1] * s, rot, o.inf ?? 0.4);
    if (o.try && !tiles.every(([a, b]) => C.walk(a, b) && !C.road[b * W + a] && !C.near(a, b, 0.8))) return false;
    for (const [a, b] of tiles) block(z, a, b); S.decor.push({ k: 'kkm', m, x: X, z: Y, rot, s, sy: o.sy, tint: o.tint }); C.keepAt(x, y, Math.max(dm[0], dm[1]) * s / T / 2); return true; };
  // a small KayKit prop (barrels, crates, tents...) at tile coords; blk blocks its tile
  C.prop = (m, x, y, rot, sc = 1, blk = false, o = {}) => { if (blk && (!C.walk(Math.floor(x + 0.5), Math.floor(y + 0.5)) && !o.force)) return false;
    S.decor.push({ k: 'kkm', m, x: tw(x), z: tw(y), rot: rot ?? C.r() * TAU, s: TWN.PK * sc, tint: o.tint, y: o.y, plain: o.plain }); if (blk) block(z, wt(tw(x)), wt(tw(y))); return true; };
  // one of the game's own props (campfire, torchpole, brazier, forge, anvil, cart, barrel, crate...)
  C.old = (k, x, y, rot = 0, extra = {}, blk = true) => { S.decor.push({ k, x: tw(x), z: tw(y), rot, ...extra }); if (blk) block(z, wt(tw(x)), wt(tw(y))); };
  C.pave = (x, y, R) => { for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) if (dx * dx + dy * dy <= R * R + 0.5) { const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X >= 0 && Y >= 0 && X < W && Y < W) C.road[Y * W + X] = 1; } };
  C.path = (pts, R = 1) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) * 2); for (let k = 0; k <= n; k++) C.pave(lerp(a, c, k / n), lerp(b, d, k / n), R); } };
  // a run of KayKit wall pieces from tile a to tile b, stretched to fit exactly
  C.wall = (x0, y0, x1, y1, o = {}) => { const ax = tw(x0), ay = tw(y0), bx = tw(x1), by = tw(y1), L = Math.hypot(bx - ax, by - ay), seg = 2.0 * TWN.K * (o.s || 1), n = Math.max(1, Math.round(L / seg)), rot = -Math.atan2(by - ay, bx - ax);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; S.decor.push({ k: 'kkm', m: o.m || 'wall_straight', x: lerp(ax, bx, t), z: lerp(ay, by, t), rot, s: TWN.K * (o.s || 1), sx: L / n / 2.0, tint: o.tint }); }
    const st = Math.ceil(L / T * 2); for (let k = 0; k <= st; k++) block(z, wt(lerp(ax, bx, k / st)), wt(lerp(ay, by, k / st))); };
  return C;
}
// the six townsfolk, the crucible, the stash, the rift, the wayshrine, the exit and the arrival spots
function twnStd(C, alias, P) {
  const { z, S } = C, NN = TWN.NN[alias], ACT = { town: 1, saltreach: 2, stillhold: 3 }[alias], [to, label] = TWN.EXIT[alias];
  const face = (p) => p[2] != null ? p[2] : 0;
  [['smith', 0], ['healer', 1], ['elder', 2], ['guard', 3], ['guard', 4], ['captain', 5]].forEach(([role, i], j) => { const p = P[['smith', 'healer', 'elder', 'guard1', 'guard2', 'captain'][j]];
    setT(z, Math.floor(p[0]), Math.floor(p[1]), 1); S.npcs.push({ k: role, name: NN[i], role, act: ACT, x: tw(p[0]), z: tw(p[1]), rot: face(p) }); });
  S.objects.push({ k: 'crucible', x: tw(P.crucible[0]), z: tw(P.crucible[1]), rot: P.crucible[2] || 0 }); block(z, Math.floor(P.crucible[0]), Math.floor(P.crucible[1]));
  S.objects.push({ k: 'stash', x: tw(P.stash[0]), z: tw(P.stash[1]), rot: P.stash[2] || 0 }); block(z, Math.floor(P.stash[0]), Math.floor(P.stash[1]));
  if (alias !== 'saltreach' && P.rift) { S.objects.push({ k: 'rift', x: tw(P.rift[0]), z: tw(P.rift[1]) }); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) setT(z, Math.floor(P.rift[0]) + dx, Math.floor(P.rift[1]) + dy, 1); }
  const [wx, wy] = P.waypoint; S.objects.push({ k: 'waypoint', x: tw(wx), z: tw(wy) }); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) setT(z, wx + dx, wy + dy, 1);
  S.objects.push({ k: 'exit', x: tw(P.exit[0]), z: tw(P.exit[1]), to, entry: 'from_town', label });
  z.entries.start = [tw(P.start[0]), tw(P.start[1])]; z.entries.from_wild = z.entries.from_barrens = z.entries.from_weald = [tw(P.gateIn[0]), tw(P.gateIn[1])];
  z.entries.waypoint = [tw(wx), tw(wy + 2.5)]; z.entries.portal = [tw(P.portal[0]), tw(P.portal[1])]; z.portalSpot = [tw(P.portal[0] + 0.5), tw(P.portal[1] - 1.5)];
  z.townC = P.centre; z.townRoad = C.road;
}
// make sure every townsperson and object can be reached from the arrival spot (carves a lane if a prop got in the way)
function twnReach(C) {
  const { z, W } = C, s = z.entries.start, sx = wt(s[0]), sy = wt(s[1]); setT(z, sx, sy, 1);
  const targets = [...z.spec.npcs, ...z.spec.objects].map(o => [wt(o.x), wt(o.z)]).concat(Object.values(z.entries).filter(Boolean).map(e => [wt(e[0]), wt(e[1])]));
  for (let pass = 0; pass < 3; pass++) { const seen = floodFrom(z, sx, sy); let ok = true;
    for (const [x, y] of targets) { let hit = false; for (let dy = -1; dy <= 1 && !hit; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < W && seen[Y * W + X]) { hit = true; break; } } if (hit) continue; ok = false;
      // walk toward the start opening tiles until a reached one is touched
      let cx = x, cy = y; for (let k = 0; k < 60; k++) { if (seen[cy * W + cx]) break; setT(z, cx, cy, 1); if (Math.abs(sx - cx) > Math.abs(sy - cy)) cx += Math.sign(sx - cx); else cy += Math.sign(sy - cy); } }
    if (ok) break; }
  // arrival spots always stand on open, reachable ground
  const seen = floodFrom(z, sx, sy);
  for (const [k, e] of Object.entries(z.entries)) { if (!e) continue; const x = wt(e[0]), y = wt(e[1]); if (seen[y * W + x]) continue; let best = null, bd = 1e9;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= W || !seen[Y * W + X]) continue; const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [X, Y]; } }
    if (best) z.entries[k] = [tw(best[0]), tw(best[1])]; }
}
// ---------------------------------------------------------------- Act I: Cinderwatch keeps its ring, gains a real camp
TWN.gen.town = function (z, orig) {
  orig(z); const C = twnCtx(z, 'town'), S = z.spec, r = C.r;
  for (const o of [...S.npcs, ...S.objects]) C.keepAt(wt(o.x), wt(o.z), 1.6); for (const e of Object.values(z.entries)) if (e) C.keepAt(wt(e[0]), wt(e[1]), 1.6); C.keepAt(31, 27, 1.6); C.keepAt(22, 22, 3.2);
  for (const d of S.decor) if (d.k !== 'palisade') C.keepAt(wt(d.x), wt(d.z), d.k === 'tent' ? 2.2 : 0.8);
  C.path([[43, 22], [30, 22], [22, 22]], 1.2); C.pave(22, 22, 3.6); C.path([[22, 22], [22, 31]], 1); C.path([[22, 28], [17, 32]], 0.8); C.path([[22, 22], [14, 19]], 0.9); C.path([[22, 22], [27, 14]], 0.8);
  const tryB = (m, spots, o = {}) => { for (const [x, y] of spots) if (C.bld(m, x, y, [22, 22], { ...o, try: true })) return [x, y]; return null; };
  const bar = tryB('building_barracks_red', [[33, 13], [34, 14], [32, 12], [35, 16]]);
  if (bar) { C.prop('weaponrack', bar[0] - 3, bar[1] + 2.2, 0.6, 1.1, true); C.prop('weaponrack', bar[0] - 1.6, bar[1] + 3.2, 0.9, 1.1, true); C.prop('flag_red', bar[0] + 1.8, bar[1] + 2.2, -1, 1.6, true); }
  const ar = tryB('building_archeryrange_red', [[27, 36], [28, 35], [26, 37], [30, 34]]);
  if (ar) { for (let i = 0; i < 3; i++) C.prop('target', ar[0] - 4.5 + i * 1.5, ar[1] - 3.5, Math.PI, 1.6, true); C.prop('bucket_arrows', ar[0] - 2.5, ar[1] - 1.8, 0, 1.4, true); }
  const lm = tryB('building_lumbermill_red', [[8, 22], [9, 23], [8, 20], [9, 25]]);
  if (lm) { C.prop('resource_lumber', lm[0] + 2.5, lm[1] - 2.6, 0.3, 1.2, true); C.prop('resource_lumber', lm[0] + 3.2, lm[1] + 2.8, -0.5, 1.2, true); C.prop('wheelbarrow', lm[0] + 3.4, lm[1], 1.2, 1.2, true); }
  tryB('building_blacksmith_red', [[10, 15], [9, 16], [11, 15]]);
  // a cluster of soldiers' tents along the north rim
  let n = 0; for (const [x, y] of [[21, 8], [24, 6.5], [33, 19], [8, 30], [14, 35], [36, 26], [25, 10]]) { if (n >= 5) break; const X = Math.round(x), Y = Math.round(y); if (!C.walk(X, Y) || C.near(X, Y, 0.6) || C.road[Y * C.W + X]) continue; C.old('campTent', x, y, C.faceRot(x, y, [22, 22]) + Math.PI / 2, { color: ['#6a5a44', '#5a4a3a', '#7a6a50'][n % 3] }, true); n++; }
  // fenland clutter: sacks, crates and a few flags on the gate
  for (const [x, y, m] of [[26, 16, 'sack'], [11.5, 24, 'crate_A_big'], [20, 13, 'crate_open'], [24, 32, 'sack'], [16, 25, 'bucket_water'], [29, 25, 'crate_B_small']]) { const X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.3) && !C.road[Y * C.W + X]) C.prop(m, x, y, null, 1.4, true); }
  C.prop('flag_red', 35.2, 19.2, Math.PI / 2, 2.2, false); C.prop('flag_red', 35.2, 24.8, Math.PI / 2, 2.2, false);
  z.townC = [22, 22]; z.townRoad = C.road; twnReach(C);
};
// ---------------------------------------------------------------- Act II: Saltreach, a harbour of white stone
TWN.coast = x => 29 + 2.2 * Math.sin(x * 0.25 + 1) + 1.2 * Math.sin(x * 0.61);
TWN.gen.saltreach = function (z) {
  const C = twnCtx(z, 'saltreach'), S = z.spec, W = z.W, r = C.r, cy = TWN.coast;
  for (let x = 3; x <= 40; x++) for (let y = 6; y < cy(x) - 0.5; y++) setT(z, x, y, 1);
  C.open(21, 1, 23, 6); // the gate lane through the north wall
  const piers = [[13, 40], [29, 38]]; for (const [px, end] of piers) for (let y = Math.floor(cy(px)) - 1; y <= end; y++) { setT(z, px, y, 1); setT(z, px + 1, y, 1); }
  z._twSea = (tx, ty) => ty > cy(tx) + 0.3 && !piers.some(([px, end]) => tx >= px - 0.2 && tx <= px + 1.2 && ty <= end + 0.6);
  const P = { smith: [33, 13.2, -2.6], healer: [10.5, 13, 2.4], elder: [29.5, 33, Math.PI], guard1: [20, 7, 0], guard2: [24, 7, 0], captain: [31.6, 21, -1.6],
    crucible: [26, 19.5, -0.4], stash: [18, 19.5, 0.4], waypoint: [22, 22], exit: [22, 1], start: [22, 17.5], gateIn: [22, 4], portal: [25, 23], centre: [22, 15] };
  for (const k of ['smith', 'healer', 'elder', 'guard1', 'guard2', 'captain', 'crucible', 'stash', 'start', 'portal']) C.keepAt(Math.floor(P[k][0]), Math.floor(P[k][1]), 1.4); C.keepAt(22, 22, 2.4); C.keepAt(22, 15, 2.2);
  // streets: gate to the square, the square to the docks, a promenade along the water
  C.path([[22, 1], [22, 15]], 1.1); C.pave(22, 15, 4.2); C.path([[22, 15], [22, 24]], 1.1); C.pave(22, 22, 2.6);
  const prom = []; for (let x = 5; x <= 39; x += 2) prom.push([x, cy(x) - 2.2]); C.path(prom, 1); C.path([[22, 15], [11, 13]], 0.8); C.path([[22, 15], [33, 13]], 0.8); C.path([[22, 18], [31, 21]], 0.7);
  for (const [px, end] of piers) C.path([[px + 0.5, cy(px) - 2], [px + 0.5, end]], 0.6);
  // the town wall, white, with two squat towers either side of the gate
  const WT = '#f0ece4'; C.wall(2.6, 5, 19.6, 5, { tint: WT }); C.wall(24.4, 5, 41.4, 5, { tint: WT }); C.wall(2, 5.4, 2, cy(2) - 0.6, { tint: WT }); C.wall(41.6, 5.4, 41.6, cy(41) - 0.6, { tint: WT });
  C.bld('building_tower_base_blue', 19.6, 4.6, [22, 12], { tint: WT }); C.bld('building_tower_base_blue', 24.4, 4.6, [22, 12], { tint: WT });
  C.bld('building_tower_A_blue', 2.4, 5.2, [22, 15], { tint: WT }); C.bld('building_tower_A_blue', 41.4, 5.2, [22, 15], { tint: WT });
  // the square: two market stalls and the old well
  C.bld('building_market_blue', 17.2, 11.6, [22, 15]); C.bld('building_market_blue', 26.8, 11.6, [22, 15]); C.bld('building_well_blue', 22, 14.2, [22, 22], { s: 0.9 });
  // houses of the harbour folk
  C.bld('building_church_blue', 8, 9.5, [22, 15], { s: 1.15 }); C.bld('building_blacksmith_blue', 35.5, 9.5, [22, 15]); C.old('forge', 37.6, 13.4, -Math.PI / 2, { light: 1 }); C.old('anvil', 35.4, 13.6, 0.4);
  C.bld('building_tavern_blue', 8.5, 19.5, [22, 18]); C.bld('building_home_A_blue', 13.6, 7.8, [22, 15]); C.bld('building_home_B_blue', 30.4, 7.8, [22, 15]);
  C.bld('building_barracks_blue', 36, 20.4, [22, 20]); C.bld('building_home_B_blue', 15.4, 21.6, [22, 22], { try: true }); C.bld('building_home_A_blue', 28.8, 16.4, [22, 15], { try: true });
  C.bld('building_watermill_blue', 4.6, cy(4.6) - 2.6, [22, 15], { try: true }); C.bld('building_windmill_blue', 5, 7.4, [22, 15], { try: true });
  C.bld('building_tower_B_blue', 38.6, cy(38.6) - 2.8, [22, 22], { try: true });
  // dock clutter: crates, barrels, sacks, salt heaps and drying nets
  const dock = [[11, 0, 'crate_A_big'], [11.6, 0.8, 'barrel'], [16.4, 0.2, 'sack'], [17, -0.4, 'crate_long_A'], [26.6, 0.4, 'barrel'], [27.2, -0.5, 'crate_open'], [32, 0, 'sack'], [33, -0.6, 'crate_A_big'], [8, -0.2, 'pallet'], [35.5, 0.2, 'barrel']];
  for (const [x, o, m] of dock) { const y = cy(x) - 3.4 + o, X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.2) && !C.road[Y * W + X]) C.prop(m, x, y, null, 1.5, true); }
  for (const [x, y] of [[19, 26.6], [25, 27.4], [9.5, 25.4]]) { const X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.5)) C.old('saltpile', x, y, r() * TAU); }
  for (const [x, y, rot] of [[12.6, 24.6, 0.2], [34, 25.4, -0.3]]) { const X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.5)) C.old('netrack', x, y, rot); }
  for (const [x, y] of [[19.5, 9.5], [24.5, 9.5], [16, 16.5], [28, 16.5]]) C.old('torchpole', x, y, 0, { light: 1 });
  for (const [x, y] of [[13.5, 18], [29.5, 23.5]]) C.prop('flag_blue', x, y, r() * TAU, 2.2, true);
  // piers and the boats tied up along them
  for (const [px, end] of piers) { const y0 = cy(px) - 1.2; S.decor.push({ k: 'pier', x: tw(px) + T / 2, z: (tw(y0) + tw(end + 0.5)) / 2, rot: 0, len: tw(end + 0.5) - tw(y0), w: 2 * T }); }
  for (const [x, y, rot, s] of [[11, 34, 0.15, 1], [16.6, 37, -0.2, 1.1], [27, 33.5, 0.1, 0.9], [32.4, 36.5, -0.15, 1.2], [6, 39, 1.2, 1], [38, 40, -1.0, 1.3], [21.5, 41, 0.6, 0.9]]) S.decor.push({ k: 'boat', x: tw(x), z: tw(y), rot, s, color: ['#6a5a48', '#4a5a6a', '#7a6a50'][Math.round(x) % 3] });
  twnStd(C, 'saltreach', P); twnReach(C);
};
// ---------------------------------------------------------------- Act III: Stillhold, a walled monastery
TWN.gen.stillhold = function (z) {
  const C = twnCtx(z, 'stillhold'), S = z.spec, W = z.W, r = C.r, x0 = 8, x1 = 35, y0 = 7, y1 = 36;
  C.open(x0, y0, x1, y1); C.open(1, 21, x0, 23);
  const P = { smith: [14.2, 27, Math.PI / 2], healer: [14.6, 14.6, 2.2], elder: [22, 17, 0], guard1: [9.6, 20, -Math.PI / 2], guard2: [9.6, 24, -Math.PI / 2], captain: [29.6, 22.5, -Math.PI / 2],
    crucible: [25.5, 20.5, 0.3], stash: [18.5, 20.5, -0.3], rift: [14, 32], waypoint: [22, 31], exit: [1, 22], start: [22, 27], gateIn: [4, 22], portal: [25, 31], centre: [22, 24] };
  for (const k of ['smith', 'healer', 'elder', 'guard1', 'guard2', 'captain', 'crucible', 'stash', 'start', 'portal']) C.keepAt(Math.floor(P[k][0]), Math.floor(P[k][1]), 1.4); C.keepAt(22, 31, 2.4); C.keepAt(14, 32, 2.4);
  // the cloister walk: a square ring of paving around the garden, a lane from the gate, the abbey steps
  C.path([[1, 22], [15, 22]], 1.1); C.path([[15, 19], [29, 19], [29, 29], [15, 29], [15, 19]], 1.1); C.path([[22, 15], [22, 19]], 1.4); C.path([[22, 29], [22, 33]], 1.1); C.pave(22, 24, 1.6);
  C.path([[15, 22], [10, 26], [10, 33]], 0.7); C.path([[29, 22], [32, 22]], 0.8);
  // walls with corner towers; the gate is a gap in the west wall between two towers
  const WT = '#9a9e94'; C.wall(x0 - 1, y0 - 1, x1 + 1, y0 - 1, { tint: WT }); C.wall(x0 - 1, y1 + 1, x1 + 1, y1 + 1, { tint: WT }); C.wall(x1 + 1, y0 - 1, x1 + 1, y1 + 1, { tint: WT });
  C.wall(x0 - 1, y0 - 1, x0 - 1, 19.6, { tint: WT }); C.wall(x0 - 1, 24.4, x0 - 1, y1 + 1, { tint: WT });
  for (const [x, y] of [[x0 - 1, y0 - 1], [x1 + 1, y0 - 1], [x0 - 1, y1 + 1], [x1 + 1, y1 + 1]]) C.bld('building_tower_A_green', x, y, [22, 22], { tint: WT });
  C.bld('building_tower_base_green', x0 - 1, 19.4, [0, 22], { tint: WT }); C.bld('building_tower_base_green', x0 - 1, 24.6, [0, 22], { tint: WT });
  // the abbey, the bell tower, the infirmary, the smithy and the warden's hall
  C.bld('building_church_green', 22, 11, [22, 30], { s: 1.75 }); C.bld('building_tower_B_green', 31, 10, [22, 24], { s: 1.1 });
  C.bld('building_tavern_green', 11.4, 11.4, [22, 24]); C.bld('building_blacksmith_green', 11, 27.2, [22, 27]); C.old('forge', 12.2, 30, Math.PI / 2, { light: 1 }); C.old('anvil', 13.8, 29.6, 0.4);
  C.bld('building_barracks_green', 32.6, 22.6, [22, 22]);
  // monks' cells along the south wall
  for (const x of [18, 26.5, 31.5]) C.bld('building_home_A_green', x, 34.4, [x, 24], { try: true });
  C.bld('building_home_A_green', 17.2, 9.4, [22, 24], { try: true }); C.bld('building_home_A_green', 27, 9.2, [22, 24], { try: true });
  // the garden in the cloister: a well among petrified trees, stone benches of headstones' cousins
  C.bld('building_well_green', 22, 24, [22, 31], { s: 1.05 });
  for (const [x, y] of [[18.4, 22], [25.6, 22.2], [18.2, 26.4], [25.8, 26.2]]) C.prop(r() < 0.5 ? 'tree_single_A' : 'tree_single_B', x, y, r() * TAU, 0.85, true, { tint: '#9a9a92', plain: 1 });
  // the graveyard in the east yard
  for (let gy = 26; gy <= 33; gy += 1.6) for (let gx = 30.4; gx <= 34.4; gx += 1.6) { const X = Math.round(gx), Y = Math.round(gy); if (C.walk(X, Y) && !C.near(X, Y, 0.2) && !C.road[Y * W + X] && r() < 0.8) C.old('grave', gx + (r() - 0.5) * 0.3, gy, -Math.PI / 2 + (r() - 0.5) * 0.3, {}, true); }
  // candles of the cloister: braziers at its corners, torches by the gate and the abbey door
  for (const [x, y] of [[16, 20], [28, 20], [16, 28], [28, 28]]) C.old('brazier', x, y, 0, { light: 1 });
  for (const [x, y] of [[9.4, 18.6], [9.4, 25.4], [19.4, 16], [24.6, 16]]) C.old('torchpole', x, y, 0, { light: 1 });
  for (const [x, y] of [[20, 15.4], [24, 15.4]]) C.prop('flag_green', x, y, 0, 2.4, true);
  for (const [x, y, m] of [[33.6, 13.4, 'sack'], [34, 15, 'crate_A_big'], [9.4, 33.6, 'resource_stone'], [12.6, 33.8, 'bucket_water'], [33.6, 17.4, 'barrel']]) { const X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.3) && !C.road[Y * W + X]) C.prop(m, x, y, null, 1.4, true); }
  // the stone forest beyond the walls
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * W, X = Math.floor(x), Y = Math.floor(y); if (X >= x0 - 2 && X <= x1 + 2 && Y >= y0 - 2 && Y <= y1 + 2) continue; if (Y >= 19 && Y <= 25 && X < x0) continue; if (C.walk(X, Y)) continue;
    S.decor.push(r() < 0.7 ? { k: 'kkm', m: pick2(r, ['tree_single_A', 'tree_single_B', 'trees_A_medium', 'trees_B_medium']), x: x * T, z: y * T, rot: r() * TAU, s: TWN.PK * (0.8 + r() * 0.5), tint: '#7e8078', plain: 1 } : { k: 'rock', x: x * T, z: y * T, rot: r() * TAU, s: 0.7 + r() * 0.8 }); }
  twnStd(C, 'stillhold', P); twnReach(C);
};
function pick2(r, a) { return a[Math.floor(r() * a.length) % a.length]; }
// ---------------------------------------------------------------- Act IV: Emberfall, a war camp split by a lava river
TWN.lavaX = y => 15.5 + 2.6 * Math.sin(y * 0.2 + 0.6);
TWN.gen.emberfall = function (z) {
  const C = twnCtx(z, 'emberfall'), S = z.spec, W = z.W, r = C.r, n = valueNoise(44, 6, G.seed + 431), c = 22;
  for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot((x - c) * 0.92, (y - c) * 1.05); if (d < 17.2 + n[y * 44 + x] * 2.4) setT(z, x, y, 1); }
  C.open(30, 20, 43, 24);
  // the lava river and a pool; two stone bridges cross it
  const lava = new Set(), bridges = [11, 31]; for (let y = 0; y < 44; y++) { const lx = TWN.lavaX(y); for (let x = 0; x < 44; x++) if (Math.abs(x - lx) < 1.7 && !bridges.some(b => Math.abs(y - b) <= 1)) { lava.add(y * W + x); setT(z, x, y, 0); } }
  for (let y = 28; y <= 38; y++) for (let x = 28; x <= 38; x++) if (Math.hypot(x - 33, (y - 33) * 1.2) < 2.6) { lava.add(y * W + x); setT(z, x, y, 0); }
  z._twLava = lava;
  const P = { smith: [10.6, 20.6, 0.9], healer: [22.4, 32.6, 0], elder: [24.6, 25, -2.4], guard1: [37, 19.6, Math.PI / 2], guard2: [37, 24.4, Math.PI / 2], captain: [28.6, 15, -0.6],
    crucible: [20.5, 19.5, 0.5], stash: [21, 25.5, 0.6], rift: [28, 33], waypoint: [24, 30], exit: [42.5, 22], start: [25, 23], gateIn: [38, 22], portal: [27, 29], centre: [24, 22] };
  for (const k of ['smith', 'healer', 'elder', 'guard1', 'guard2', 'captain', 'crucible', 'stash', 'start', 'portal']) C.keepAt(Math.floor(P[k][0]), Math.floor(P[k][1]), 1.4); C.keepAt(24, 30, 2.4); C.keepAt(28, 33, 2.4); C.keepAt(24, 22, 2.2);
  C.path([[43, 22], [24, 22]], 1.2); C.pave(24, 22, 3); C.path([[24, 22], [TWN.lavaX(11) + 4, 11], [TWN.lavaX(11) - 4, 11], [9, 16]], 1); C.path([[24, 22], [22, 31], [TWN.lavaX(31) + 4, 31], [TWN.lavaX(31) - 4, 31]], 1); C.path([[24, 22], [28, 15]], 0.8);
  for (const by of bridges) { const lx = TWN.lavaX(by); S.decor.push({ k: 'lbridge', x: tw(lx), z: tw(by), rot: 0, len: 5 * T, w: 3 * T }); }
  // spiked barricades on the rim of the camp instead of a palisade
  const rim = []; for (let y = 1; y < 43; y++) for (let x = 1; x < 43; x++) { if (z.grid[y * W + x] !== 1) continue; let edge = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = (y + dy) * W + x + dx; if (z.grid[i] === 0 && !lava.has(i)) edge = true; }
    if (edge && !(x > 33 && y >= 20 && y <= 24)) rim.push([x, y]); }
  for (const [x, y] of rim) { block(z, x, y); if ((x + y) % 2 === 0) S.decor.push({ k: 'spikes', x: tw(x), z: tw(y), rot: Math.atan2(x - c, y - c) + Math.PI / 2 }); }
  // the Marshal's keep, the barracks, catapult towers and the forge across the river
  C.bld('building_castle_yellow', 30.5, 9.5, [24, 22], { s: 0.82 }); C.bld('building_barracks_yellow', 35.6, 14.6, [24, 22], { try: true }) || C.bld('building_barracks_yellow', 34.6, 15.6, [24, 22], { try: true });
  C.bld('building_tower_catapult_yellow', 34.6, 29, [24, 22], { try: true }); C.bld('building_tower_catapult_yellow', 21.6, 8.6, [24, 22], { try: true }); C.bld('building_tower_catapult_yellow', 27.4, 37.6, [24, 22], { try: true });
  C.bld('building_blacksmith_yellow', 7.4, 18.4, [12, 22]); C.old('forge', 9.2, 22.4, Math.PI / 2, { light: 1 }); C.old('anvil', 9.6, 24.4, 0.6); C.bld('building_home_A_yellow', 7.4, 26.4, [12, 24], { try: true });
  C.bld('building_church_yellow', 22, 35.6, [22, 28], { try: true }); C.bld('building_destroyed', 19, 15.4, [24, 22], { try: true }); C.bld('building_scaffolding', 31.6, 25.2, [24, 22], { try: true }) || C.bld('building_scaffolding', 30.6, 26.4, [24, 22], { try: true });
  C.bld('building_destroyed', 9, 33.4, [12, 26], { try: true }); C.bld('building_tavern_yellow', 17.8, 26.6, [24, 22], { try: true });
  // soldiers' tents, weapon racks and training dummies
  let nt = 0; for (const [x, y] of [[27.6, 18.4], [22.6, 13.8], [31.4, 19.2], [19.6, 21.4], [28.8, 27], [33.6, 33.8]]) { const X = Math.round(x), Y = Math.round(y); if (!C.walk(X, Y) || C.near(X, Y, 0.6) || C.road[Y * W + X]) continue; C.old('campTent', x, y, C.faceRot(x, y, [24, 22]), { color: ['#5a3a2e', '#6a4a3a', '#4a2a22'][nt % 3] }, true); C.keepAt(Math.round(x), Math.round(y), 1.2); nt++; }
  for (const [x, y, m] of [[33, 18, 'weaponrack'], [32.4, 17.4, 'weaponrack'], [22.6, 18, 'target'], [21.4, 18.4, 'target'], [26, 26.4, 'crate_A_big'], [26.8, 27.2, 'barrel'], [12.4, 17.6, 'resource_stone'], [8.8, 24.6, 'crate_open'], [35.8, 26.4, 'resource_lumber'], [23.6, 33.4, 'sack']]) { const X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.3) && !C.road[Y * W + X]) C.prop(m, x, y, C.faceRot(x, y, [24, 22]), 1.5, true); }
  C.old('campfire', 24, 22, 0, { light: 1 }); for (const [x, y] of [[29, 21], [29, 23], [20.5, 23], [24, 17.6], [16.6, 11], [16.6, 31]]) C.old('brazier', x, y, 0, { light: 1 });
  for (const [x, y] of [[35.6, 19.4], [35.6, 24.6], [28.4, 12.6]]) C.prop('flag_yellow', x, y, Math.PI / 2, 2.4, true);
  // black rocks along the lava banks
  for (let y = 0; y < 44; y += 1) for (let x = 0; x < 44; x++) { const i = y * W + x; if (!lava.has(i) || r() > 0.16) continue; let bank = false; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { const j = (y + dy) * W + x + dx; if (!lava.has(j)) bank = true; } if (bank) S.decor.push({ k: 'kkm', m: pick2(r, ['rock_single_C', 'rock_single_D', 'rock_single_E']), x: tw(x) + (r() - 0.5), z: tw(y) + (r() - 0.5), rot: r() * TAU, s: TWN.PK * (0.9 + r() * 0.8), tint: '#3a302c' }); }
  twnStd(C, 'stillhold', P); twnReach(C);
};
// ---------------------------------------------------------------- Act V: Lastlight, a lighthouse on a spit of land in a frozen sea
TWN.spit = (x, y) => { const cx = 22 + 2 * Math.sin(y * 0.3), hw = y < 4 ? 0 : 3.4 + (y - 4) * 0.32 + 1.2 * Math.sin(y * 0.7 + 1); return Math.abs(x - cx) < hw || Math.hypot(x - 22, y - 5.5) < 3.8; };
TWN.gen.lastlight = function (z) {
  const C = twnCtx(z, 'lastlight'), S = z.spec, W = z.W, r = C.r, land = TWN.spit;
  for (let y = 2; y < 44; y++) for (let x = 1; x < 43; x++) if (land(x, y)) setT(z, x, y, 1);
  C.open(20, 38, 24, 43);
  z._twSea = (tx, ty) => ty < 44.5 && !land(tx, ty);
  const P = { smith: [27.4, 22.6, -2.4], healer: [26.4, 32.4, -2.3], elder: [22, 10.2, 0], guard1: [19.6, 39, Math.PI], guard2: [24.4, 39, Math.PI], captain: [16.6, 36.4, 2.2],
    crucible: [25, 25.5, -0.5], stash: [19, 25.5, 0.5], waypoint: [22, 29], exit: [22, 42.5], start: [22, 32], gateIn: [22, 38], portal: [25, 30], centre: [22, 26] };
  for (const k of ['smith', 'healer', 'elder', 'guard1', 'guard2', 'captain', 'crucible', 'stash', 'start', 'portal']) C.keepAt(Math.floor(P[k][0]), Math.floor(P[k][1]), 1.4); C.keepAt(22, 29, 2.4); C.keepAt(22, 6, 3);
  // the path up the spine of the spit to the lighthouse
  const sp = []; for (let y = 43; y >= 9; y -= 2) sp.push([22 + 2 * Math.sin(y * 0.3), y]); C.path(sp, 1); C.pave(22, 29, 2.6); C.pave(22, 7, 3);
  // the lighthouse
  C.bld('building_tower_B_blue', 22, 5.6, [22, 30], { s: 1.45, inf: 0.2 }); S.decor.push({ k: 'lighthouse', x: tw(22), z: tw(5.6), rot: 0, h: 2.49 * TWN.K * 1.45 });
  // houses with snow on their roofs, a windmill, a smithy, the watch hall
  C.bld('building_tavern_blue', 15.6, 27, [22, 27], { try: true }) || C.bld('building_tavern_blue', 16, 28.4, [22, 28], { try: true });
  C.bld('building_church_blue', 29.4, 34.6, [22, 32], { try: true }) || C.bld('building_church_blue', 29, 36, [22, 33], { try: true });
  C.bld('building_blacksmith_blue', 25.8, 19.4, [21, 20], { try: true }); C.bld('building_windmill_blue', 17.4, 15.4, [22, 16], { try: true }) || C.bld('building_windmill_blue', 18, 17, [22, 17], { try: true });
  C.bld('building_home_A_blue', 29.4, 27.6, [22, 27], { try: true }); C.bld('building_home_B_blue', 14.2, 33.6, [22, 33], { try: true }); C.bld('building_home_A_blue', 17.6, 21, [22, 21], { try: true });
  C.bld('building_barracks_blue', 13, 38.6, [22, 37], { try: true }) || C.bld('building_barracks_blue', 13.6, 37.4, [22, 37], { try: true }); C.bld('building_tower_base_blue', 32, 39, [22, 37], { try: true });
  C.old('forge', 23.6, 21, 0, { light: 1 }); C.old('anvil', 25.6, 22.8, 0.5);
  // braziers up the path keep the cold back; firewood, fish racks, crates
  for (const [x, y] of [[19.4, 36], [24.8, 36], [19.6, 22.6], [24.6, 22.4], [20.4, 14], [24, 12], [19.4, 9], [25, 9]]) { const X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.2)) C.old('brazier', x, y, 0, { light: 1 }); }
  for (const [x, y, m] of [[30.8, 27.6, 'resource_lumber'], [12.6, 30.4, 'resource_lumber'], [26, 40.4, 'crate_A_big'], [27, 41, 'barrel'], [16.4, 41, 'sack'], [31, 31, 'crate_B_small'], [13.4, 24.4, 'barrel']]) { const X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.3) && !C.road[Y * W + X]) C.prop(m, x, y, null, 1.5, true); }
  for (const [x, y, rot] of [[31.6, 30.4, 1.2], [12.2, 27.6, -1.3]]) { const X = Math.round(x), Y = Math.round(y); if (C.walk(X, Y) && !C.near(X, Y, 0.4)) C.old('netrack', x, y, rot); }
  for (const [x, y] of [[20.2, 31.6], [23.8, 31.6]]) C.prop('flag_blue', x, y, 0, 2.2, true);
  // boats frozen into the sea ice, ice ridges and snowy rocks around the shore
  for (const [x, y, rot, s] of [[9, 14, 0.9, 1.1], [35, 12, -0.6, 1], [6.5, 31, 1.7, 1.2], [38.5, 27, -1.4, 1], [33, 4, 0.3, 0.9], [11, 4.5, -0.4, 1]]) if (!land(x, y)) S.decor.push({ k: 'boat', x: tw(x), z: tw(y), rot, s, frozen: 1, color: '#5a5a62' });
  for (let i = 0; i < 160; i++) { const x = r() * 44, y = r() * 42, X = Math.floor(x), Y = Math.floor(y); if (land(x, y)) continue; let shore = false; for (const [dx, dy] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) if (land(x + dx, y + dy)) shore = true; if (!shore && r() > 0.1) continue;
    const big = !shore && r() < 0.5; S.decor.push({ k: 'kkm', m: pick2(r, ['rock_single_C', 'rock_single_D', 'rock_single_E', 'rock_single_B']), x: x * T, z: y * T, rot: r() * TAU, s: big ? TWN.PK * (2.2 + r() * 1.6) : TWN.PK * (1 + r() * 1.2), sy: big ? 0.6 : 1, tint: '#e4ecf4' }); }
  twnStd(C, 'saltreach', P); twnReach(C);
};
// ---------------------------------------------------------------- hooks into world generation
genSanctum = wrap(genSanctum, function (orig, z) { if (z.id !== 'emberfall' && z.id !== 'lastlight') return orig(z); const was = TWN.REAL; TWN.REAL = z.id; try { return orig(z); } finally { TWN.REAL = was; } });
genTown = wrap(genTown, function (orig, z) {
  const id = TWN.REAL || z.id, f = TWN.gen[id]; if (!f || z.W !== 44) return orig(z);
  try { f(z, orig); z._tw = id; } catch (e) { console.warn('town layout', id, e); z.grid.fill(0); z.spec = { objects: [], packs: [], torches: [], decor: [], npcs: [] }; z.entries = {}; orig(z); }
});
// rebuilt houses (v111) keep off the streets and away from the town's own centre
try { REB.free = wrap(REB.free, function (orig, z, x, y, rad, keep, m) { if (!z._tw || z._tw === 'town') return orig.call(this, z, x, y, rad, keep, m);
  for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) { if (!isWalk(z, x + dx, y + dy)) return false; if (z.townRoad && z.townRoad[(y + dy) * z.W + x + dx]) return false; }
  for (const [kx, ky] of keep) if (Math.hypot(kx - x, ky - y) < rad + (m ?? 2.2)) return false; const c = z.townC || [22, 22]; return Math.hypot(x - c[0], y - c[1]) >= rad + 3; }); } catch (e) { }
// ---------------------------------------------------------------- the look: light, particles, mist, music, ground
Object.assign(ZONE_LIGHT, {
  saltreach: { hemi: [0xd8e0ec, 0x6a6252, 1.75], sun: [0xfff2dc, 2.1], fog: [0x4a5662, 0.012], plight: [0xffe0b0, 3, 12], bg: 0x4a5662 },
  stillhold: { hemi: [0x9cac96, 0x2e3628, 1.7], sun: [0xd8e2b8, 1.55], fog: [0x1e261c, 0.016], plight: [0xffd8a0, 6, 14], bg: 0x1a2018 },
  emberfall: { hemi: [0xd08a70, 0x4a1a0c, 1.6], sun: [0xffa070, 1.7], fog: [0x2a0a04, 0.018], plight: [0xffa060, 6, 14], bg: 0x200804 },
  lastlight: { hemi: [0xb8cce8, 0x3a4658, 1.6], sun: [0xe8f2ff, 1.8], fog: [0x223044, 0.015], plight: [0xffd0a0, 5, 14], bg: 0x223044 },
});
Object.assign(AMB_STYLE, {
  snow: { n: 130, col: 0xffffff, size: 0.2, rise: -0.9, wander: 0.8, blink: 0.1, y: [0, 7], op: 0.75 },
  ash: { n: 90, col: 0xc0b4a8, size: 0.16, rise: -0.35, wander: 0.5, blink: 0.25, y: [0, 6], op: 0.5 },
  leaves: { n: 45, col: 0xc8d4a0, size: 0.2, rise: -0.25, wander: 0.7, blink: 0.5, y: [0.3, 5], op: 0.55 },
  spray: { n: 60, col: 0xf0f8ff, size: 0.12, rise: 0.12, wander: 0.9, blink: 1, y: [0.1, 2.5], op: 0.6 },
});
TWN.AMB = { saltreach: 'spray', stillhold: 'leaves', emberfall: 'ash', lastlight: 'snow' };
AMB.build = wrap(AMB.build, function (orig, k) { const id = G.zone && G.zone.id, o = TWN.AMB[id]; return orig.call(this, o && AMB_STYLE[o] ? o : k); });
try { for (const id of ['town', 'stillhold', 'lastlight']) MIST.zones.add(id); } catch (e) { }
try { Object.assign(FMUS.Z, { town: 'town_theme', saltreach: 'safe_room_theme', stillhold: 'magical_theme', emberfall: 'unrest_theme', lastlight: 'wind_ambient' }); } catch (e) { }
Object.assign(GTEX.Z, { town: ['mud', '#8e7e6a', 6], saltreach: ['salt', '#f4eee4', 13], stillhold: ['moss', '#c0c8b0', 6], emberfall: ['basalt', '#8a7a74', 7], lastlight: ['frost', '#f0f4fa', 6, 1.15] });
TWN.ROAD = { town: '#a89a88', saltreach: '#fbf8f2', stillhold: '#b4b6aa', emberfall: '#6e605a', lastlight: '#d8e0ea' };
// ---------------------------------------------------------------- procedural props of the towns
buildProp = wrap(buildProp, function (orig, kind, opt = {}) {
  if (kind === 'campTent') return orig('tent', opt);
  if (!['kkm', 'pier', 'boat', 'saltpile', 'netrack', 'grave', 'spikes', 'lbridge', 'lighthouse'].includes(kind)) return orig(kind, opt);
  const g = new THREE.Group(); if (kind === 'kkm' || kind === 'lighthouse') return g;
  const wood = M('twWood', { tex: 'wood', color: '#7a5e44', occ: true }), dark = M('twWoodD', { tex: 'wood', color: '#4a3a2c', occ: true }), stone = M('twStone', { tex: 'rock', color: '#8a8680', occ: true, flat: true });
  if (kind === 'pier') { const L = opt.len || 10, w = opt.w || 4;
    for (let z0 = -L / 2 + 0.3; z0 < L / 2; z0 += 0.55) mk(geo('twPlank', () => new THREE.BoxGeometry(1, 0.08, 0.48)), wood, g, 0, 0.12, z0).scale.x = w;
    for (let z0 = -L / 2 + 0.6; z0 < L / 2; z0 += 2.4) for (const s of [-1, 1]) mk(geo('twPost', () => new THREE.CylinderGeometry(0.12, 0.14, 1.6, 6).translate(0, 0, 0)), dark, g, s * (w / 2 - 0.15), 0, z0);
    for (const s of [-1, 1]) mk(geo('twRail', () => new THREE.BoxGeometry(0.08, 0.08, 1)), dark, g, s * (w / 2 - 0.15), 0.75, 0).scale.z = L; }
  else if (kind === 'boat') { const s = opt.s || 1, hull = M('twHull' + (opt.color || ''), { tex: 'wood', color: opt.color || '#6a5a48', occ: true });
    const hg = geo('twHull', () => { const sh = new THREE.Shape(); sh.moveTo(0, -1.9); sh.quadraticCurveTo(0.95, -0.9, 0.85, 0.6); sh.lineTo(0.7, 1.6); sh.lineTo(-0.7, 1.6); sh.lineTo(-0.85, 0.6); sh.quadraticCurveTo(-0.95, -0.9, 0, -1.9);
      return new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false, curveSegments: 6 }).rotateX(Math.PI / 2).translate(0, 0.45, 0); });
    const h = mk(hg, hull, g); h.scale.set(s, s, s); mk(geo('twSeat', () => new THREE.BoxGeometry(1.4, 0.08, 0.35)), dark, g, 0, 0.36 * s, 0.2 * s).scale.setScalar(s);
    if (s > 1.05) { mk(geo('twMast', () => new THREE.CylinderGeometry(0.05, 0.07, 3.2, 5).translate(0, 1.6, 0)), dark, g, 0, 0.3, -0.2); }
    g.position.y = opt.frozen ? 0.05 : -0.12; if (opt.frozen) g.rotation.z = 0.12; }
  else if (kind === 'saltpile') { const m = M('twSalt', { color: '#f6f4f0', rough: 0.6, flat: true }); for (let i = 0; i < 3; i++) { const c = mk(geo('twSaltC', () => jitterGeo(new THREE.ConeGeometry(0.9, 1.0, 7).translate(0, 0.5, 0), 0.08, 9)), m, g, (i - 1) * 0.8, 0, (i % 2) * 0.5); c.scale.setScalar(1 - Math.abs(i - 1) * 0.3); } }
  else if (kind === 'netrack') { for (const s of [-1, 1]) mk(geo('twNetP', () => new THREE.CylinderGeometry(0.05, 0.06, 2.1, 5).translate(0, 1.05, 0)), dark, g, s * 1.1, 0, 0); mk(geo('twNetB', () => new THREE.CylinderGeometry(0.04, 0.04, 2.4, 5).rotateZ(Math.PI / 2)), dark, g, 0, 1.95, 0);
    const net = new THREE.Mesh(geo('twNet', () => new THREE.PlaneGeometry(2.1, 1.5).translate(0, 1.15, 0)), M('twNetM', { tex: 'cloth', color: '#9a8e72', side: true, transparent: true, opacity: 0.75 })); g.add(net); }
  else if (kind === 'grave') { const m = M('twGrave', { tex: 'rock', color: '#7e8278', occ: true }); mk(geo('twGrave', () => jitterGeo(new THREE.BoxGeometry(0.55, 0.85, 0.16, 1, 2, 1).translate(0, 0.42, 0), 0.03, 5)), m, g).rotation.z = (opt.rot || 0) * 0.05; mk(geo('twMound', () => new THREE.BoxGeometry(0.6, 0.12, 1.1).translate(0, 0.06, 0.65)), M('twMoundM', { tex: 'dirt', color: '#5a5a48' }), g); }
  else if (kind === 'spikes') { for (let i = -2; i <= 2; i++) { const s = mk(geo('twSpike', () => new THREE.ConeGeometry(0.11, 1.7, 5).translate(0, 0.85, 0)), dark, g, i * 0.4, 0, 0); s.rotation.x = 0.45 + (i % 2) * 0.12; } mk(geo('twSpikeB', () => new THREE.CylinderGeometry(0.07, 0.07, 2.1, 5).rotateZ(Math.PI / 2).translate(0, 0.35, 0.15)), dark, g); }
  else if (kind === 'lbridge') { const L = opt.len || 10, w = opt.w || 6, sm = M('twBridge', { tex: 'flag', color: '#4a403c', occ: true });
    mk(geo('twBrD', () => new THREE.BoxGeometry(1, 0.22, 1).translate(0, 0.08, 0)), sm, g).scale.set(L, 1, w - 0.6);
    for (const s of [-1, 1]) { const rl = mk(geo('twBrR', () => jitterGeo(new THREE.BoxGeometry(1, 0.55, 0.35, 4, 1, 1).translate(0, 0.45, 0), 0.04, 3)), sm, g, 0, 0, s * (w / 2 - 0.2)); rl.scale.x = L; } }
  return g;
});
// ---------------------------------------------------------------- textures made on a canvas
TWN.canvasTex = (n, fn, rep) => { const cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), d = c.createImageData(n, n); fn(d.data, n); c.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep, rep); return t; };
TWN.ripple = () => TWN._rip || (TWN._rip = TWN.canvasTex(128, (a, n) => { const hgt = (x, y) => Math.sin((x * 3 + y) / n * TAU * 2) * 0.5 + Math.sin((x - y * 2) / n * TAU * 3) * 0.3 + Math.sin((x * 5 - y * 3) / n * TAU) * 0.2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1), i = (y * n + x) * 4; a[i] = 128 - dx * 90; a[i + 1] = 128 - dy * 90; a[i + 2] = 255; a[i + 3] = 255; } }));
TWN.lavaTex = () => { if (TWN._lava) return TWN._lava; const n = 128, v = valueNoise(n, 8, 77), v2 = valueNoise(n, 20, 78); const t = TWN.canvasTex(n, (a) => { for (let i = 0; i < n * n; i++) { const k = clamp(v[i] * 0.65 + v2[i] * 0.45, 0, 1), crust = k < 0.42;
  a[i * 4] = crust ? 60 + k * 80 : 255; a[i * 4 + 1] = crust ? 18 + k * 20 : 90 + (k - 0.42) * 300; a[i * 4 + 2] = crust ? 10 : 20 + (k - 0.42) * 60; a[i * 4 + 3] = 255; } }); t.colorSpace = THREE.SRGBColorSpace; return TWN._lava = t; };
TWN.iceTex = () => { if (TWN._ice) return TWN._ice; const n = 256, v = valueNoise(n, 10, 91); const cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), d = c.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const k = v[i]; d.data[i * 4] = 196 + k * 40; d.data[i * 4 + 1] = 214 + k * 30; d.data[i * 4 + 2] = 228 + k * 24; d.data[i * 4 + 3] = 255; } c.putImageData(d, 0, 0);
  const r = RNG(5); c.strokeStyle = 'rgba(120,150,175,0.55)'; c.lineWidth = 1.2; for (let k = 0; k < 26; k++) { let x = r() * n, y = r() * n; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return TWN._ice = t; };
// a soft mask over a square of the world [x0, x0 + size]: 1 where fn(world x, world z) holds, blurred into a soft edge
TWN.mask = (x0, size, px, fn, blur = 2) => { const n = Math.round(size / px), cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), d = c.createImageData(n, n); let v = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) v[y * n + x] = fn(x0 + (x + 0.5) * px, x0 + (y + 0.5) * px) ? 1 : 0;
  for (let p = 0; p < 2; p++) { const o = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, k = 0; for (let e = -blur; e <= blur; e++) { const X = x + e; if (X >= 0 && X < n) { s += v[y * n + X]; k++; } } o[y * n + x] = s / k; } v = o;
    const o2 = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, k = 0; for (let e = -blur; e <= blur; e++) { const Y = y + e; if (Y >= 0 && Y < n) { s += v[Y * n + x]; k++; } } o2[y * n + x] = s / k; } v = o2; }
  for (let i = 0; i < n * n; i++) { const g = Math.round(clamp(v[i], 0, 1) * 255); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = g; d.data[i * 4 + 3] = 255; } c.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.channel = 1; return t; };
// a flat sheet over [x0, x0 + size] with uv1 0..1 for the mask and the map repeated rep times
TWN.sheet = (x0, size, y, mat) => { const g = new THREE.PlaneGeometry(size, size, 1, 1).rotateX(-Math.PI / 2).translate(x0 + size / 2, y, x0 + size / 2); g.setAttribute('uv1', g.attributes.uv.clone()); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m; };
TWN.surface = function (z) {
  const id = z._tw, grp = z.group, S = z.W * T;
  // paved streets in the town's own stone
  if (typeof GTEX_DATA !== 'undefined' && GTEX_DATA.cobble && z.townRoad && localStorage.getItem('hollowmarch_gtex') !== '0') {
    const map = new THREE.TextureLoader().load(GTEX_DATA.cobble); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(S / 5, S / 5); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const road = z.townRoad, alpha = TWN.mask(0, S, 0.5, (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return tx >= 0 && ty >= 0 && tx < z.W && ty < z.W && road[ty * z.W + tx] === 1; }, 2);
    const m = new THREE.MeshStandardMaterial({ map, alphaMap: alpha, color: new THREE.Color(TWN.ROAD[id] || '#a0988c'), roughness: 0.9, metalness: 0, transparent: true, opacity: id === 'lastlight' ? 0.55 : 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const s = TWN.sheet(0, S, 0.012, m); s.renderOrder = 1; grp.add(s); }
  const P = 64, x0 = -P, size = S + 2 * P;
  if (z._twSea && id === 'saltreach') { // the sea, moving gently
    const nm = TWN.ripple().clone(); nm.repeat.set(size / 9, size / 9); nm.needsUpdate = true; const alpha = TWN.mask(x0, size, 1, (x, y) => z._twSea(x / T - 0.5, y / T - 0.5), 2);
    const m = new THREE.MeshStandardMaterial({ color: 0x2c5a6c, roughness: 0.18, metalness: 0.25, normalMap: nm, normalScale: new THREE.Vector2(0.55, 0.55), alphaMap: alpha, transparent: true, opacity: 0.94, depthWrite: false });
    const s = TWN.sheet(x0, size, 0.08, m); s.renderOrder = 2; s.onBeforeRender = () => { const t = G.time || 0; nm.offset.set(t * 0.012, t * 0.02); }; grp.add(s);
    const deep = TWN.sheet(x0, size, 0.04, new THREE.MeshBasicMaterial({ color: 0x0e2430, alphaMap: TWN.mask(x0, size, 1, (x, y) => z._twSea(x / T - 3.5, y / T - 3.5) && z._twSea(x / T + 2.5, y / T - 3.5), 3), transparent: true, depthWrite: false }));
    deep.renderOrder = 1; grp.add(deep); }
  if (z._twSea && id === 'lastlight') { // the frozen sea
    const map = TWN.iceTex().clone(); map.repeat.set(size / 26, size / 26); map.needsUpdate = true; const alpha = TWN.mask(x0, size, 1, (x, y) => z._twSea(x / T - 0.5, y / T - 0.5), 2);
    const m = new THREE.MeshStandardMaterial({ map, color: 0xdceaf4, roughness: 0.3, metalness: 0.08, alphaMap: alpha, transparent: true, depthWrite: false, emissive: 0x18283a, emissiveIntensity: 0.6 });
    const s = TWN.sheet(x0, size, 0.05, m); s.renderOrder = 2; grp.add(s); }
  if (z._twLava) { // the lava river, slowly flowing, bright enough for the glow pass
    const lv = z._twLava, map = TWN.lavaTex().clone(); map.repeat.set(S / 7, S / 7); map.needsUpdate = true; const alpha = TWN.mask(0, S, 0.5, (x, y) => lv.has(Math.floor(y / T) * z.W + Math.floor(x / T)), 2);
    const m = new THREE.MeshBasicMaterial({ map, color: 0xffffff, alphaMap: alpha, transparent: true, depthWrite: false });
    const s = TWN.sheet(0, S, 0.06, m); s.renderOrder = 2; s.onBeforeRender = () => { const t = G.time || 0; map.offset.set(t * 0.006, -t * 0.018); }; grp.add(s);
    const crust = TWN.sheet(0, S, 0.03, new THREE.MeshBasicMaterial({ color: 0x120604, alphaMap: TWN.mask(0, S, 0.5, (x, y) => { for (const [a, b] of [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) if (lv.has(Math.floor((y + b) / T) * z.W + Math.floor((x + a) / T))) return true; return false; }, 3), transparent: true, opacity: 0.85, depthWrite: false }));
    crust.renderOrder = 1; grp.add(crust); }
  // nothing of the dark border wood stands on the water or the ice
  if (z._twSea) grp.traverse(o => { if (!o.isInstancedMesh || o.userData.kkm) return; const mt = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); let hit = false;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mt); mt.decompose(p, q, sc); if (z._twSea(p.x / T - 0.5, p.z / T - 0.5)) { mt.compose(p, q, new THREE.Vector3(0, 0, 0)); o.setMatrixAt(i, mt); hit = true; } } if (hit) o.instanceMatrix.needsUpdate = true; });
  // the lighthouse lamp and its sweeping beam
  for (const d of z.spec.decor) if (d.k === 'lighthouse') { const top = new THREE.Group(); top.position.set(d.x, d.h + 0.6, d.z); grp.add(top); glowSprite(0xfff0b0, 7, top, 0); glowSprite(0xffffff, 2.4, top, 0);
    const bm = new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const beam = new THREE.Mesh(geo('twBeam', () => new THREE.CylinderGeometry(0.35, 4.2, 30, 14, 1, true).rotateZ(Math.PI / 2).translate(15, 0, 0)), bm); top.add(beam); const b2 = beam.clone(); b2.rotation.y = Math.PI; top.add(b2);
    beam.onBeforeRender = () => { top.rotation.y = (G.time || 0) * 0.55; top.updateMatrixWorld(true); }; }
  // gulls wheeling over the harbour
  if (id === 'saltreach') { const gm = new THREE.MeshBasicMaterial({ color: 0xf4f4f0, side: THREE.DoubleSide }), wg = geo('twGullW', () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.25, 0, 0, 0.25, 1.1, 0.05, 0.05], 3)); g.computeVertexNormals(); return g; });
    for (let i = 0; i < 7; i++) { const b = new THREE.Group(), L = new THREE.Mesh(wg, gm), R = new THREE.Mesh(wg, gm); R.scale.x = -1; b.add(L, R); grp.add(b); const cx = tw(8 + i * 4.5), cz = tw(30 + (i % 3) * 3), rad = 6 + (i % 4) * 2.5, sp = 0.25 + (i % 3) * 0.08, ph = i * 1.7, hy = 9 + (i % 3) * 1.6;
      L.onBeforeRender = () => { const t = (G.time || 0) * sp + ph, f = Math.sin((G.time || 0) * 7 + ph) * 0.5; b.position.set(cx + Math.cos(t) * rad, hy + Math.sin(t * 2) * 0.6, cz + Math.sin(t) * rad); b.rotation.y = -t; L.rotation.z = f; R.rotation.z = -f; b.updateMatrixWorld(true); }; } }
};
// ---------------------------------------------------------------- the KayKit models, instanced per model and tint
TWN.load = function () {
  if (this.loading || typeof TOWNS_GLB === 'undefined') return this.loading;
  return this.loading = (async () => {
    try {
      await (HOUSES.load() || Promise.resolve());
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
      const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const g = await new Promise((res, rej) => L.parse(b64buf(TOWNS_GLB), '', res, rej)), geos = {};
      for (const node of g.scene.children) { node.updateMatrixWorld(true); const parts = [];
        node.traverse(o => { if (!o.isMesh) return; const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, gg = new THREE.BufferGeometry();
          for (const [k, a] of Object.entries(src.attributes)) { if (!['position', 'normal', 'uv'].includes(k)) continue; const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j); gg.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize)); }
          gg.applyMatrix4(o.matrixWorld); parts.push(gg); });
        if (!parts.length) continue; const gm = parts.length === 1 ? parts[0] : DPROPS.merge(parts); gm.computeBoundingSphere(); geos[node.name] = gm; }
      this.geos = geos; for (const z of this.pending) this.attach(z); this.pending.clear();
    } catch (e) { console.warn('town models', e); }
  })();
};
TWN.mat = function (zid, tint, plain) {
  const k = zid + '|' + (tint || '') + (plain ? '|p' : ''); if (this.mats[k]) return this.mats[k];
  const m = new THREE.MeshLambertMaterial({ map: plain ? null : HOUSES.map || null, color: new THREE.Color(tint || this.TINT[zid] || '#8c8278'), flatShading: !!plain }); addOcclusion(m);
  if (zid === 'lastlight') { const prev = m.onBeforeCompile; m.onBeforeCompile = sh => { prev(sh); sh.vertexShader = 'varying float vSnow;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vSnow = objectNormal.y;');
    sh.fragmentShader = 'varying float vSnow;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), smoothstep(0.45, 0.8, vSnow) * 0.85);'); }; m.customProgramCacheKey = () => 'twSnow'; }
  return this.mats[k] = m;
};
TWN.mats = {};
TWN.attach = function (z) {
  if (!z.group || !z._tw || z._twOn) return; if (!this.geos) { this.pending.add(z); this.load(); return; }
  const list = z.spec.decor.filter(d => d.k === 'kkm'); if (!list.length) return; z._twOn = true;
  const hg = HOUSES.geos || {}, buckets = new Map();
  for (const d of list) { const gg = this.geos[d.m] || hg[d.m]; if (!gg) continue; const k = d.m + '|' + (d.tint || '') + (d.plain ? 'p' : '') + '|' + (d.x < z.W ? 0 : 1) + (d.z < z.W ? 0 : 1); (buckets.get(k) || buckets.set(k, { gg, d, L: [] }).get(k)).L.push(d); }
  const o = new THREE.Object3D();
  for (const { gg, d: d0, L } of buckets.values()) { const im = new THREE.InstancedMesh(gg, this.mat(z._tw, d0.tint, d0.plain), L.length);
    L.forEach((d, i) => { o.position.set(d.x, d.y || 0, d.z); o.rotation.set(0, d.rot || 0, 0); o.scale.set(d.sx ?? d.s, d.s * (d.sy || 1), d.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.computeBoundingSphere(); im.castShadow = d0.s >= this.K * 0.8; im.receiveShadow = true; im.userData.kkm = true; im.name = 'townModel'; z.group.add(im); }
};
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { if (z && z._tw) { z._twOn = false; TWN.surface(z); TWN.attach(z); } } catch (e) { console.warn('town look', e); } });
setTimeout(() => TWN.load(), 0);
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred126) { h.dataset.cred125 = 1; h.insertAdjacentHTML('beforeend', ' Town buildings and props of Saltreach, Stillhold, Emberfall and Lastlight: <b>KayKit Medieval Hexagon Pack</b> (CC0). More Flare soundtrack pieces in the towns (CC-BY-SA 3.0).'); } });
window.__TWN = TWN;
window.__camDist = d => { if (d) camDist = d; return camDist; };
