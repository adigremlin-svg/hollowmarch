
// ===================== WORLD: ZONES, GENERATION, COLLISION, PATHING =====================
let scene, camera, renderer, sun, hemi, playerLight; const torchLights = [];
const T = 2; // tile size in world units
function later(sec, fn) { G.timers.push({ t: G.time + sec, fn }); }
function runTimers() { if (!G.timers.length) return; const due = G.timers.filter(x => x.t <= G.time); if (!due.length) return; G.timers = G.timers.filter(x => x.t > G.time); for (const x of due) x.fn(); }
const G = { timers: [], time: 0, zones: {}, zone: null, player: null, summons: [], projectiles: [], fx: [], hover: null, paused: true, seed: 1, portal: null, showLabels: false, mapOn: false, run: true, held: null };
const tw = t => (t + 0.5) * T; // tile -> world centre
const wt = x => Math.floor(x / T);
function isWalk(z, tx, ty) { return tx >= 0 && ty >= 0 && tx < z.W && ty < z.H && z.grid[ty * z.W + tx] === 1; }
function walkW(x, y) { const z = G.zone; return isWalk(z, wt(x), wt(y)); }
function flyW(x, y) { const z = G.zone, tx = wt(x), ty = wt(y); return tx >= 0 && ty >= 0 && tx < z.W && ty < z.H && z.grid[ty * z.W + tx] >= 1; } // projectiles fly over lava
function circleFree(x, y, r) {
  const z = G.zone; const x0 = wt(x - r), x1 = wt(x + r), y0 = wt(y - r), y1 = wt(y + r);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (isWalk(z, tx, ty)) continue; const cx = clamp(x, tx * T, tx * T + T), cy = clamp(y, ty * T, ty * T + T);
    if ((cx - x) ** 2 + (cy - y) ** 2 < r * r) return false;
  }
  return true;
}
function moveCircle(e, dx, dy) { const r = e.rad || 0.4; let moved = false; if (circleFree(e.x + dx, e.z, r)) { e.x += dx; moved = true; } if (circleFree(e.x, e.z + dy, r)) { e.z += dy; moved = true; } return moved; }
function losClear(ax, ay, bx, by, r = 0.3) { const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 0.5); for (let i = 1; i < n; i++) { const t = i / n; if (!circleFree(lerp(ax, bx, t), lerp(ay, by, t), r)) return false; } return true; }
function findPath(sx, sy, ex, ey, maxN = 6000) {
  const z = G.zone, W = z.W; let s = [wt(sx), wt(sy)], e = [wt(ex), wt(ey)];
  if (!isWalk(z, e[0], e[1])) { // nearest walkable to goal
    let best = null, bd = 1e9; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (isWalk(z, e[0] + dx, e[1] + dy)) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [e[0] + dx, e[1] + dy]; } } if (!best) return null; e = best; }
  const key = (x, y) => y * W + x, start = key(s[0], s[1]), goal = key(e[0], e[1]); if (start === goal) return [[ex, ey]];
  const g = new Map([[start, 0]]), came = new Map(), open = [[0, start]], closed = new Set(); let n = 0;
  const h = (k) => { const x = k % W, y = (k / W) | 0; const dx = Math.abs(x - e[0]), dy = Math.abs(y - e[1]); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
  const push = (it) => { open.push(it); let i = open.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (open[p][0] <= open[i][0]) break;[open[p], open[i]] = [open[i], open[p]]; i = p; } };
  const pop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let i = 0; for (; ;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < open.length && open[l][0] < open[m][0]) m = l; if (r < open.length && open[r][0] < open[m][0]) m = r; if (m === i) break;[open[m], open[i]] = [open[i], open[m]]; i = m; } } return top; };
  while (open.length && n++ < maxN) {
    const [, cur] = pop(); if (cur === goal) break; if (closed.has(cur)) continue; closed.add(cur);
    const cx = cur % W, cy = (cur / W) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (!isWalk(z, nx, ny)) continue; if (dx && dy && (!isWalk(z, cx + dx, cy) || !isWalk(z, cx, cy + dy))) continue;
      const nk = key(nx, ny), ng = g.get(cur) + (dx && dy ? 1.414 : 1); if (ng < (g.get(nk) ?? 1e9)) { g.set(nk, ng); came.set(nk, cur); push([ng + h(nk), nk]); }
    }
  }
  if (!came.has(goal)) return null;
  const pts = []; let k = goal; while (k !== start) { pts.push([tw(k % W), tw((k / W) | 0)]); k = came.get(k); } pts.reverse();
  pts[pts.length - 1] = isWalk(z, wt(ex), wt(ey)) ? [ex, ey] : pts[pts.length - 1];
  // smooth
  const out = []; let ax = sx, ay = sy, i = 0;
  while (i < pts.length) { let j = pts.length - 1; while (j > i && !losClear(ax, ay, pts[j][0], pts[j][1], 0.42)) j--; out.push(pts[j]); ax = pts[j][0]; ay = pts[j][1]; i = j + 1; }
  return out;
}
function floodFrom(z, sx, sy) { const W = z.W, seen = new Uint8Array(W * z.H), st = [[sx, sy]]; seen[sy * W + sx] = 1; while (st.length) { const [x, y] = st.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (isWalk(z, nx, ny) && !seen[ny * W + nx]) { seen[ny * W + nx] = 1; st.push([nx, ny]); } } } return seen; }
function bfsDist(z, sx, sy) { const W = z.W, d = new Int32Array(W * z.H).fill(-1), q = [[sx, sy]]; d[sy * W + sx] = 0; let qi = 0; while (qi < q.length) { const [x, y] = q[qi++]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (isWalk(z, nx, ny) && d[ny * W + nx] < 0) { d[ny * W + nx] = d[y * W + x] + 1; q.push([nx, ny]); } } } return d; }

// ---- generation ----
function newZone(id) { const S = ZONES[id].size; return { id, W: S, H: S, grid: new Uint8Array(S * S), explored: new Uint8Array(S * S), entries: {}, spec: { objects: [], packs: [], torches: [], decor: [], npcs: [] }, monsters: [], objects: [], loot: [], npcs: [], corpses: [], flames: [], built: false }; }
function setT(z, x, y, v) { if (x >= 0 && y >= 0 && x < z.W && y < z.H) z.grid[y * z.W + x] = v; }
function block(z, x, y) { setT(z, x, y, 0); }
function genTown(z) {
  const A3 = z.id === 'stillhold', A2 = z.id === 'saltreach', r = RNG(G.seed * 7 + 1 + (A2 ? 99 : 0) + (A3 ? 177 : 0)), n = valueNoise(44, 6, G.seed + 3 + (A2 ? 50 : 0) + (A3 ? 91 : 0)), c = 22;
  for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot(x - c, y - c); if (d < 16.5 + n[y * 44 + x] * 2) setT(z, x, y, 1); }
  for (let y = 19; y <= 25; y++) for (let x = 30; x < 44; x++) setT(z, x, y, 1); // gate road
  // palisade ring on floor edge
  const pal = [];
  for (let y = 1; y < 43; y++) for (let x = 1; x < 43; x++) { if (z.grid[y * 44 + x] !== 1) continue; let edge = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (z.grid[(y + dy) * 44 + x + dx] === 0) edge = true; if (edge && !(x > 34 && y >= 20 && y <= 24)) pal.push([x, y]); }
  pal.forEach(([x, y]) => { block(z, x, y); z.spec.decor.push({ k: 'palisade', x: tw(x), z: tw(y), rot: Math.atan2(x - c, y - c) + Math.PI / 2 }); });
  for (let y = 19; y <= 25; y++) for (let x = 39; x < 44; x++) if (y === 19 || y === 25) block(z, x, y);
  z.spec.decor.push({ k: 'gate', x: tw(37), z: tw(22), rot: Math.PI / 2 });
  const S = z.spec;
  S.decor.push({ k: 'campfire', x: tw(22), z: tw(22), light: 1 }); block(z, 22, 22);
  [[12, 12, 0.6, '#6a5a44'], [30, 11, -0.4, '#5a3a2a'], [11, 28, 2.3, '#4a4a3a'], [30, 31, -2.4, '#6a4a3a'], [17, 8, 0.1, '#5a5040']].map(t => A2 ? [t[0], t[1], t[2], ['#d8d0c0', '#a8c0c8', '#c8b898', '#e0dcd0', '#90a8b0'][t[0] % 5]] : A3 ? [t[0], t[1], t[2], ['#5a6a50', '#7a7468', '#4a5a4a', '#8a8478', '#6a7a60'][t[0] % 5]] : t).forEach(([x, y, rot, color]) => { S.decor.push({ k: 'tent', x: tw(x), z: tw(y), rot, color }); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) block(z, x + dx, y + dy); });
  S.decor.push({ k: 'forge', x: tw(13), z: tw(18), rot: Math.PI / 2, light: 1 }); block(z, 13, 18); S.decor.push({ k: 'anvil', x: tw(15) + 0.5, z: tw(20), rot: 0.4 }); block(z, 15, 20);
  S.decor.push({ k: 'cart', x: tw(27), z: tw(9), rot: 0.6 }); block(z, 27, 9); S.decor.push({ k: 'crate', x: tw(25), z: tw(8), rot: 0.2 }); block(z, 25, 8);
  S.decor.push({ k: 'barrel', x: tw(10), z: tw(21), rot: 0 }); S.decor.push({ k: 'barrel', x: tw(10) + 0.8, z: tw(22), rot: 0 }); block(z, 10, 21); block(z, 10, 22);
  [[18, 17], [26, 17], [18, 27], [27, 27], [34, 19], [34, 25], [15, 30], [31, 15]].forEach(([x, y]) => { S.decor.push({ k: 'torchpole', x: tw(x), z: tw(y), light: 1 }); block(z, x, y); });
  const NN = A3 ? ['Brother Anselm', 'Mother Verity', 'Abbot Ravel', 'Brother Kel', 'Sister Maud'] : A2 ? ['Tamsin Glassburn', 'Mother Ilke', 'Harbour-Reeve Odo', 'Ser Coll', 'Ser Wren'] : ['Bram Ironvein', 'Sister Oriel', 'Elder Corvin', 'Warden Hask', 'Warden Ilsa']; const ACT = A3 ? 3 : A2 ? 2 : 1;
  S.npcs.push({ k: 'smith', name: NN[0], role: 'smith', act: ACT, x: tw(15), z: tw(17.5), rot: 0.8 });
  S.npcs.push({ k: 'healer', name: NN[1], role: 'healer', act: ACT, x: tw(28), z: tw(14), rot: -0.5 });
  S.npcs.push({ k: 'elder', name: NN[2], role: 'elder', act: ACT, x: tw(24.5), z: tw(24.5), rot: -2.4 });
  S.npcs.push({ k: 'guard', name: NN[3], role: 'guard', act: ACT, x: tw(36), z: tw(18.6), rot: Math.PI / 2 });
  S.npcs.push({ k: 'guard', name: NN[4], role: 'guard', act: ACT, x: tw(36), z: tw(25.4), rot: Math.PI / 2 });
  S.npcs.push({ k: 'captain', name: A3 ? 'Warden-Captain Oriane' : A2 ? 'Captain Ysra Vane' : 'Sergeant Maddoc', role: 'captain', act: ACT, x: tw(27), z: tw(19.5), rot: -1.2 });
  S.objects.push({ k: 'crucible', x: tw(13.5), z: tw(22.5), rot: 0.5 }); block(z, 13, 22);
  S.objects.push({ k: 'stash', x: tw(19), z: tw(26.5), rot: 0.6 }); block(z, 19, 27);
  if (!A2) S.objects.push({ k: 'rift', x: tw(17), z: tw(32.5) }); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) setT(z, 17 + dx, 32 + dy, 1);
  S.objects.push({ k: 'waypoint', x: tw(22), z: tw(31) }); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) setT(z, 22 + dx, 31 + dy, 1);
  S.objects.push({ k: 'exit', x: tw(42.5), z: tw(22), to: A3 ? 'weald' : A2 ? 'barrens' : 'wild', entry: 'from_town', label: A3 ? 'To the Petrified Weald' : A2 ? 'To the Salt Barrens' : 'To the Gloamfens' });
  z.entries.start = [tw(21), tw(25)]; z.entries.from_wild = z.entries.from_barrens = z.entries.from_weald = [tw(38), tw(22)]; z.entries.waypoint = [tw(22), tw(33.5)]; z.entries.portal = [tw(25), tw(31)]; z.portalSpot = [tw(25.5), tw(29.5)];
}
function genWild(z) {
  const A3 = z.id === 'weald', A2 = z.id === 'barrens' || A3, W = 96, r = RNG(G.seed * 13 + 2 + (A2 ? 77 : 0) + (A3 ? 61 : 0)), n = fbm(96, 6, 3, G.seed + 11), nb = valueNoise(96, 8, G.seed + 17);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const m = 3 + nb[y * W + x] * 4, bd = Math.min(x, y, W - 1 - x, W - 1 - y); if (bd > m && n[y * W + x] < 0.6) setT(z, x, y, 1); }
  const ty = 20 + Math.floor(r() * 56); let cx = 2, cy = 48; const path = [];
  const carve = (px, py, rad) => { for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) if (dx * dx + dy * dy <= rad * rad + 1) { const X = px + dx, Y = py + dy; if (X > 0 && Y > 1 && X < W - 1 && Y < W - 2) setT(z, X, Y, 1); } };
  while (cx < 90) { path.push([cx, cy]); carve(cx, cy, 2); if (r() < 0.65) cx++; else cy += cy < ty ? 1 : cy > ty ? -1 : (r() < 0.5 ? 1 : -1); cy = clamp(cy, 8, 88); if (r() < 0.15) cy += r() < 0.5 ? -1 : 1; }
  carve(4, 48, 4); carve(89, ty, 4); for (let x = 0; x < 4; x++) for (let y = 45; y <= 51; y++) setT(z, x, y, 1);
  // side spur to the Drowned Chapel
  const cp = path[Math.floor(path.length * 0.56)], cdir = cp[1] > 48 ? -1 : 1, cend = [cp[0], cp[1] + cdir * 7]; if (!A2) for (let k = 0; k <= 7; k++) carve(cp[0], cp[1] + cdir * k, 2);
  const seen = floodFrom(z, 4, 48); for (let i = 0; i < W * W; i++) if (z.grid[i] === 1 && !seen[i]) z.grid[i] = 0;
  const S = z.spec;
  S.objects.push({ k: 'exit', x: tw(0.5), z: tw(48), to: A3 ? 'stillhold' : A2 ? 'saltreach' : 'town', entry: A3 ? 'from_weald' : A2 ? 'from_barrens' : 'from_wild', label: A3 ? 'To Stillhold' : A2 ? 'To Saltreach' : 'To Cinderwatch' });
  S.objects.push({ k: 'exit', x: tw(91), z: tw(ty), to: A3 ? 'cloister1' : A2 ? 'glass1' : 'oss1', entry: 'from_up', label: A3 ? 'The Lichen Cloister' : A2 ? 'Vaults of the Glass Choir' : 'Ossuary of Saint Imrel', prop: 'stairsdown', rot: -Math.PI / 2 });
  for (let dy = -2; dy <= 2; dy++) for (let dx = 0; dx <= 3; dx++) block(z, 91 + dx, ty + dy); setT(z, 91, ty, 1);
  z.entries.from_town = [tw(4), tw(48)]; z.entries.from_oss1 = z.entries.from_glass1 = z.entries.from_cloister1 = [tw(87), tw(ty)];
  if (!A2) S.objects.push({ k: 'exit', x: tw(cend[0]), z: tw(cend[1]), to: 'chapel', entry: 'from_up', label: 'The Drowned Chapel', prop: 'stairsdown', rot: cdir < 0 ? 0 : Math.PI }); for (let dx = -1; dx <= 1; dx++) block(z, cend[0] + dx, cend[1] + cdir); z.entries.from_chapel = [tw(cp[0]), tw(cp[1] + cdir * 4)];
  const nearChap = A2 ? () => false : (x, y) => Math.abs(x - cp[0]) <= 3 && (y - cp[1]) * cdir >= -2 && (y - cp[1]) * cdir <= 9;
  const mid = path[Math.floor(path.length * 0.45)]; S.objects.push({ k: 'waypoint', x: tw(mid[0]), z: tw(mid[1]) }); z.entries.waypoint = [tw(mid[0] + 2), tw(mid[1])]; z.portalSpot = null;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setT(z, mid[0] + dx, mid[1] + dy, 1);
  const floorTiles = []; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (z.grid[y * W + x] === 1) floorTiles.push([x, y]);
  const far = (x, y, d) => Math.hypot(x - 4, y - 48) > d && Math.hypot(x - mid[0], y - mid[1]) > 5 && !nearChap(x, y);
  // ruins
  for (let i = 0; i < 9; i++) { const [x, y] = pick(floorTiles); if (!far(x, y, 10)) continue; const k = r(); for (let j = 0; j < 4; j++) { const X = x + irnd(-3, 3), Y = y + irnd(-3, 3); if (!isWalk(z, X, Y)) continue; const kind = k < 0.5 ? (r() < 0.5 ? 'brokenpillar' : 'pillar') : 'grave'; S.decor.push({ k: kind, x: tw(X), z: tw(Y), rot: r() * TAU }); block(z, X, Y); }
    S.decor.push({ k: 'bones', x: tw(x), z: tw(y), rot: r() * 6 }); if (r() < 0.5) S.decor.push({ k: 'brazier', x: tw(x + 1), z: tw(y + 1), light: 1 }); }
  // trees & rocks on solid fringe
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (z.grid[y * W + x] !== 0) continue; let adj = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (isWalk(z, x + dx, y + dy)) adj = true; const p = adj ? 0.75 : 0.12; if (r() < p) S.decor.push({ k: r() < 0.45 ? 'tree' : 'rock', x: tw(x) + (r() - .5), z: tw(y) + (r() - .5), rot: r() * TAU, s: 0.7 + r() * 0.8 }); }
  for (let i = 0; i < 40; i++) { const [x, y] = pick(floorTiles); if (isWalk(z, x, y) && far(x, y, 6)) { S.decor.push({ k: 'rock', x: tw(x), z: tw(y), rot: r() * TAU, s: 0.4 + r() * 0.4 }); block(z, x, y); } }
  // packs
  const packs = []; for (let i = 0; i < 400 && packs.length < 32; i++) { const [x, y] = pick(floorTiles); if (!isWalk(z, x, y) || !far(x, y, 16)) continue; if (packs.some(p => Math.hypot(p[0] - x, p[1] - y) < 6)) continue; packs.push([x, y]); }
  packs.forEach(([x, y]) => { const lv = Math.round(A3 ? lerp(20, 22, x / W) : A2 ? lerp(10, 12, x / W) : lerp(1, 3, x / W)); const t = r(); const kind = A3 ? (t < 0.32 ? 'stonehusk' : t < 0.6 ? 'basilisk' : t < 0.85 ? 'lichenseer' : 'stalker') : A2 ? (t < 0.3 ? 'saltwight' : t < 0.55 ? 'scuttler' : t < 0.8 ? 'glassling' : 'stalker') : t < 0.38 ? 'ashling' : t < 0.54 ? 'spinehog' : t < 0.74 ? 'stalker' : 'mirelurch'; S.packs.push({ kind, x: tw(x), z: tw(y), lvl: lv, n: kind === 'ashling' ? irnd(4, 7) : irnd(3, 5), hexer: kind === 'ashling' && r() < 0.5, champ: r() < 0.22, unique: r() < 0.14 }); });
  const sk = path[Math.floor(path.length * 0.72)]; S.packs.push(A3 ? { special: 'shepherd', kind: 'lichenseer', x: tw(sk[0]), z: tw(sk[1]), lvl: 22, n: 5 } : A2 ? { kind: 'saltwight', x: tw(sk[0]), z: tw(sk[1]), lvl: 12, n: 5, salthag: true } : { kind: 'ashling', x: tw(sk[0]), z: tw(sk[1]), lvl: 3, n: 5, skarrow: true });
  for (let i = 0; i < 12; i++) { const [x, y] = pick(floorTiles); if (isWalk(z, x, y) && far(x, y, 8)) { S.objects.push({ k: 'barrel', x: tw(x), z: tw(y) }); } }
  for (let i = 0, n = 0; i < 60 && n < 2; i++) { const [x, y] = pick(floorTiles); if (!isWalk(z, x, y) || !far(x, y, 14) || !isWalk(z, x + 1, y) || !isWalk(z, x - 1, y)) continue; S.objects.push({ k: 'shrine', type: SHRINE_POOL[Math.floor(r() * SHRINE_POOL.length)], x: tw(x), z: tw(y) }); block(z, x, y); n++; }
  for (let i = 0; i < 4; i++) { const [x, y] = pick(floorTiles); if (isWalk(z, x, y) && far(x, y, 12)) S.objects.push({ k: 'chest', x: tw(x), z: tw(y), locked: r() < 0.3, rot: r() * TAU }); }
  planEvents(z, floorTiles, far, A3 ? 3 : z.id === 'barrens' ? 2 : 1);
}
function genDungeon(z, depth) {
  const W = z.W, r = RNG(depth === 4 ? Math.floor(Math.random() * 1e9) : G.seed * 31 + depth * 7), rooms = [];
  for (let i = 0; i < 300 && rooms.length < 15; i++) { const w = 5 + Math.floor(r() * 7), h = 5 + Math.floor(r() * 7), x = 2 + Math.floor(r() * (W - w - 4)), y = 2 + Math.floor(r() * (W - h - 4)); if (rooms.some(o => x < o.x + o.w + 3 && x + w + 3 > o.x && y < o.y + o.h + 3 && y + h + 3 > o.y)) continue; rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) }); }
  rooms.forEach(o => { for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) setT(z, x, y, 1); });
  const corr = (a, b) => { let x = a.cx, y = a.cy; const hz = r() < 0.5; const step = (tx, ty) => { while (x !== tx || y !== ty) { if (x !== tx) x += Math.sign(tx - x); else y += Math.sign(ty - y); setT(z, x, y, 1); setT(z, x + 1, y, 1); setT(z, x, y + 1, 1); } }; if (hz) { step(b.cx, a.cy); step(b.cx, b.cy); } else { step(a.cx, b.cy); step(b.cx, b.cy); } };
  const inT = new Set([0]); while (inT.size < rooms.length) { let best = null, bd = 1e9; for (const i of inT) for (let j = 0; j < rooms.length; j++) if (!inT.has(j)) { const d = Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cy - rooms[j].cy); if (d < bd) { bd = d; best = [i, j]; } } corr(rooms[best[0]], rooms[best[1]]); inT.add(best[1]); }
  for (let k = 0; k < 3; k++) corr(pick(rooms), pick(rooms));
  const S = z.spec, r0 = rooms[0]; const dist = bfsDist(z, r0.cx, r0.cy);
  let farI = 1, fd = -1; rooms.forEach((o, i) => { const d = dist[o.cy * W + o.cx]; if (d > fd) { fd = d; farI = i; } }); const rf = rooms[farI];
  // up stairs on top wall of room0
  const DM = { 1: ['wild', 'from_oss1', 'Up to the Gloamfens', 'oss2', 'Down to the Second Depth'], 2: ['oss1', 'from_down', 'Up to the First Depth', 'sanctum', 'Into the Thorned Sanctum'], 3: ['wild', 'from_chapel', 'Up to the Gloamfens'], 4: ['town', 'portal', 'Leave the Rift'], 5: ['barrens', 'from_glass1', 'Up to the Salt Barrens', 'glass2', 'Down to the Lower Vault'], 6: ['glass1', 'from_down', 'Up to the Upper Vault', 'throne', 'Approach the Prism Throne'], 7: ['weald', 'from_cloister1', 'Up to the Petrified Weald', 'cloister2', 'Down to the Lower Cloister'], 8: ['cloister1', 'from_down', 'Up to the Upper Cloister', 'apex', 'Climb to the Hollow Apex'] }[depth];
  const up = DM[0], upEntry = DM[1]; const hasDown = !!DM[3];
  S.objects.push({ k: 'exit', x: tw(r0.cx), z: r0.y * T + 0.9, to: up, entry: upEntry, label: DM[2], prop: 'stairsup', rot: 0 });
  z.entries.from_up = [tw(r0.cx), tw(r0.cy + 1)];
  const down = DM[3];
  if (hasDown) S.objects.push({ k: 'exit', x: tw(rf.cx), z: tw(rf.cy), to: down, entry: 'from_up', label: DM[4], prop: 'stairsdown', rot: 0 });
  if (hasDown) for (let dx = -1; dx <= 1; dx++) block(z, rf.cx + dx, rf.cy - 1); z.entries.from_down = [tw(rf.cx), tw(rf.cy + 2)];
  if (!isWalk(z, rf.cx, rf.cy + 2)) z.entries.from_down = [tw(rf.cx + 1), tw(rf.cy + 1)];
  if (depth === 2 || depth === 6 || depth === 8) { const wr = rooms[1]; S.objects.push({ k: 'waypoint', x: tw(wr.cx), z: tw(wr.cy) }); z.entries.waypoint = [tw(wr.cx + 2), tw(wr.cy)]; }
  // torches along room walls
  rooms.forEach(o => { for (let x = o.x + 1; x < o.x + o.w - 1; x += 4) { if (!isWalk(z, x, o.y - 1)) S.torches.push({ x: tw(x), z: o.y * T + 0.15, rot: 0 }); if (!isWalk(z, x, o.y + o.h)) S.torches.push({ x: tw(x), z: (o.y + o.h) * T - 0.15, rot: Math.PI }); }
    for (let y = o.y + 2; y < o.y + o.h - 1; y += 4) { if (!isWalk(z, o.x - 1, y)) S.torches.push({ x: o.x * T + 0.15, z: tw(y), rot: Math.PI / 2 }); if (!isWalk(z, o.x + o.w, y)) S.torches.push({ x: (o.x + o.w) * T - 0.15, z: tw(y), rot: -Math.PI / 2 }); } });
  rooms.forEach((o, i) => { if (o.w >= 8 && o.h >= 8 && i !== farI) for (const [px, py] of [[o.x + 2, o.y + 2], [o.x + o.w - 3, o.y + 2], [o.x + 2, o.y + o.h - 3], [o.x + o.w - 3, o.y + o.h - 3]]) { S.decor.push({ k: 'pillar', x: tw(px), z: tw(py) }); block(z, px, py); } });
  const shrineTypes = SHRINE_POOL; const others = rooms.filter((o, i) => i !== 0 && i !== farI);
  for (let i = 0; i < 3; i++) { const o = others[(i * 4 + depth) % others.length]; S.objects.push({ k: 'shrine', type: shrineTypes[Math.floor(r() * shrineTypes.length)], x: tw(o.x + 1), z: tw(o.y + o.h - 2) }); block(z, o.x + 1, o.y + o.h - 2); }
  for (let i = 0; i < 5; i++) { const o = pick(others); const cx = o.x + o.w - 2, cy = o.y + 1; if (isWalk(z, cx, cy)) { S.objects.push({ k: 'chest', x: tw(cx), z: tw(cy), locked: r() < 0.35, rot: Math.PI }); block(z, cx, cy); } }
  for (let i = 0; i < 16; i++) { const o = pick(rooms.slice(1)); const x = o.x + Math.floor(r() * o.w), y = r() < 0.5 ? o.y : o.y + o.h - 1; if (isWalk(z, x, y)) S.objects.push({ k: 'barrel', x: tw(x), z: tw(y) }); }
  for (let i = 0; i < 14; i++) { const o = pick(rooms); S.decor.push({ k: 'bones', x: tw(o.x + r() * o.w), z: tw(o.y + r() * o.h), rot: r() * 6 }); }
  const lv = ZONES[z.id].mlvl;
  rooms.forEach((o, i) => { if (i === 0) return; const np = o.w * o.h > 60 ? 3 : 2; for (let k = 0; k < np; k++) { const t = r(); const kind = depth >= 7 ? (t < 0.32 ? 'stonehusk' : t < 0.58 ? 'lichenseer' : t < 0.82 ? 'basilisk' : 'wraith') : depth >= 5 ? (t < 0.35 ? 'saltwight' : t < 0.6 ? 'glassling' : t < 0.8 ? 'scuttler' : 'wraith') : depth === 4 ? pick(G.rift && G.rift.theme ? RIFT_THEMES[G.rift.theme].kinds : ['ashling', 'gravebound', 'wraith', 'mirelurch', 'bloat', 'stalker', 'spinehog']) : depth === 1 ? (t < 0.45 ? 'gravebound' : t < 0.7 ? 'mirelurch' : t < 0.8 ? 'bloat' : t < 0.9 ? 'wraith' : 'ashling') : depth === 3 ? (t < 0.3 ? 'wraith' : t < 0.55 ? 'bloat' : t < 0.8 ? 'mirelurch' : 'gravebound') : (t < 0.4 ? 'gravebound' : t < 0.65 ? 'wraith' : t < 0.8 ? 'bloat' : 'ashling'); S.packs.push({ kind, x: tw(o.x + 1 + r() * (o.w - 2)), z: tw(o.y + 1 + r() * (o.h - 2)), lvl: lv[0] + (r() < 0.5 ? 1 : 0), n: (kind === 'ashling' ? irnd(3, 6) : irnd(3, 4)) + (depth === 4 && G.rift && G.rift.mods.includes('swarming') ? 2 : 0), hexer: kind === 'ashling' && depth < 5, champ: r() < (depth === 4 ? 0.3 : 0.24), unique: r() < (depth === 4 ? 0.18 : 0.15) }); } });
  if (depth === 3) { S.packs.push({ kind: 'wraith', x: tw(rf.cx), z: tw(rf.cy), lvl: lv[1], n: 4, abbess: true }); for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (isWalk(z, rf.cx + dx, rf.cy + dy)) S.decor.push({ k: 'grave', x: tw(rf.cx + dx), z: tw(rf.cy + dy), rot: r() * 6 }); }
  z.rooms = rooms;
}
function genSanctum(z) {
  const A3 = z.id === 'apex', AV = z.id === 'vault', A2 = z.id === 'throne', W = z.W, c = [23, 18], r = RNG(G.seed * 41 + (A2 ? 5 : 0) + (A3 ? 9 : 0) + (AV ? 13 : 0));
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (Math.hypot(x - c[0], y - c[1]) < 12.5) setT(z, x, y, 1); if (x >= 21 && x <= 25 && y >= 28 && y <= 41) setT(z, x, y, 1); if (x >= 18 && x <= 28 && y >= 38 && y <= 43) setT(z, x, y, 1); }
  const S = z.spec;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + Math.PI / 8, x = Math.round(c[0] + Math.cos(a) * 8.5), y = Math.round(c[1] + Math.sin(a) * 8.5); if (y > 26) continue; S.decor.push({ k: 'pillar', x: tw(x), z: tw(y) }); block(z, x, y); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.round(c[0] + Math.cos(a) * 11), y = Math.round(c[1] + Math.sin(a) * 11); if (y > 26) continue; S.decor.push({ k: 'brazier', x: tw(x), z: tw(y), light: 1 }); block(z, x, y); }
  for (let i = 0; i < 16; i++) { const a = r() * TAU, d = 11.5 + r() * 1.5; S.decor.push({ k: A2 || A3 || AV ? 'brokenpillar' : 'thorns', x: tw(c[0] + Math.cos(a) * d), z: tw(c[1] + Math.sin(a) * d), rot: r() * 6 }); }
  [[18, 40], [28, 40], [18, 30], [28, 30]].forEach(([x, y]) => S.torches.push({ x: tw(x), z: tw(y), rot: 0, free: true }));
  S.objects.push({ k: 'exit', x: tw(23), z: 43.9 * T - 0.9, to: AV ? 'town' : A3 ? 'cloister2' : A2 ? 'glass2' : 'oss2', entry: AV ? 'portal' : 'from_down', label: AV ? 'Flee to Cinderwatch' : A3 ? 'Back to the Lower Cloister' : A2 ? 'Back to the Lower Vault' : 'Back to the Second Depth', prop: 'stairsup', rot: Math.PI });
  z.entries.from_up = [tw(23), tw(40)];
  const bl = AV ? 34 : A3 ? 28 : A2 ? 18 : 9, ml = A3 ? 27 : A2 ? 17 : 8, mk1 = A3 ? 'stonehusk' : A2 ? 'saltwight' : 'gravebound', mk2 = A3 ? 'lichenseer' : A2 ? 'glassling' : 'wraith';
  S.packs.push({ kind: AV ? 'unwept' : A3 ? 'hollowking' : A2 ? 'regent' : 'matriarch', x: tw(23), z: tw(12), lvl: bl, n: 1, boss: true }); if (AV) { z.bossCenter = [tw(23), tw(18)]; return; }
  S.packs.push({ kind: mk1, x: tw(15), z: tw(21), lvl: ml, n: 3 }); S.packs.push({ kind: mk1, x: tw(31), z: tw(21), lvl: ml, n: 3 });
  S.packs.push({ kind: mk2, x: tw(23), z: tw(33), lvl: ml, n: 2 });
  z.bossCenter = [tw(23), tw(18)];
}
function generateZone(id) {
  const z = newZone(id);
  if (id === 'town') genTown(z); else if (id === 'wild') genWild(z); else if (id === 'oss1') genDungeon(z, 1); else if (id === 'oss2') genDungeon(z, 2); else if (id === 'chapel') genDungeon(z, 3); else if (id === 'rift') genDungeon(z, 4); else if (id === 'saltreach') genTown(z); else if (id === 'barrens') genWild(z); else if (id === 'glass1') genDungeon(z, 5); else if (id === 'glass2') genDungeon(z, 6); else if (id === 'stillhold') genTown(z); else if (id === 'weald') genWild(z); else if (id === 'cloister1') genDungeon(z, 7); else if (id === 'cloister2') genDungeon(z, 8); else genSanctum(z);
  return z;
}

// ---- mesh building ----
function quadGeo(tiles, y, uvScale) {
  const pos = [], uv = [], nor = [], idx = []; let v = 0;
  for (const [tx, ty] of tiles) { const x0 = tx * T, x1 = x0 + T, z0 = ty * T, z1 = z0 + T; pos.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1); uv.push(x0 / uvScale, -z0 / uvScale, x1 / uvScale, -z0 / uvScale, x1 / uvScale, -z1 / uvScale, x0 / uvScale, -z1 / uvScale); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); idx.push(v, v + 2, v + 1, v, v + 3, v + 2); v += 4; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
function wallGeo(z, H) {
  const pos = [], uv = [], nor = [], idxS = [], idxT = []; let v = 0; const W = z.W;
  const face = (ax, az, bx, bz, nx, nz) => { pos.push(ax, 0, az, bx, 0, bz, bx, H, bz, ax, H, az); const ua = (ax + az) / 3, ub = (bx + bz) / 3; uv.push(ua, 0, ub, 0, ub, H / 3, ua, H / 3); for (let i = 0; i < 4; i++) nor.push(nx, 0, nz); idxS.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; };
  for (let ty = 0; ty < z.H; ty++) for (let tx = 0; tx < W; tx++) {
    if (z.grid[ty * W + tx] !== 0) continue; let adj = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (isWalk(z, tx + dx, ty + dy)) adj = true; if (!adj) continue;
    if (z.decorBlocked && z.decorBlocked.has(ty * W + tx)) continue;
    const x0 = tx * T, x1 = x0 + T, z0 = ty * T, z1 = z0 + T;
    if (isWalk(z, tx, ty - 1)) face(x1, z0, x0, z0, 0, -1); if (isWalk(z, tx, ty + 1)) face(x0, z1, x1, z1, 0, 1);
    if (isWalk(z, tx - 1, ty)) face(x0, z0, x0, z1, -1, 0); if (isWalk(z, tx + 1, ty)) face(x1, z1, x1, z0, 1, 0);
    pos.push(x0, H, z0, x1, H, z0, x1, H, z1, x0, H, z1); uv.push(0, 0, 1, 0, 1, 1, 0, 1); for (let i = 0; i < 4; i++) nor.push(0, 1, 0); idxT.push(v, v + 2, v + 1, v, v + 3, v + 2); v += 4;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([...idxS, ...idxT]); g.addGroup(0, idxS.length, 0); g.addGroup(idxS.length, idxT.length, 1); return g;
}
function treeGeo() { return geo('deadtree', () => { const r = RNG(77), parts = [new THREE.CylinderGeometry(0.12, 0.25, 3.2, 6).translate(0, 1.6, 0)]; for (let i = 0; i < 5; i++) { const l = 0.8 + r() * 1.2, g = new THREE.CylinderGeometry(0.03, 0.09, l, 4).translate(0, l / 2, 0); g.rotateZ(0.6 + r() * 0.6); g.rotateY(r() * TAU); g.translate(0, 1.4 + r() * 1.6, 0); parts.push(g); } return jitterGeo(mergeGeometries(parts), 0.05, 3); }); }
function rockGeo() { return geo('rockI', () => jitterGeo(new THREE.IcosahedronGeometry(0.9, 1).scale(1, 0.7, 1), 0.35, 21)); }
function buildZone(z) {
  const grp = new THREE.Group(); z.group = grp; const W = z.W, isDun = z.id.startsWith('oss') || z.id === 'sanctum' || z.id === 'chapel' || z.id === 'rift' || z.id.startsWith('glass') || z.id === 'throne' || z.id.startsWith('cloister') || z.id === 'apex' || z.id === 'vault' || z.id.startsWith('forge') || z.id === 'pyre';
  const all = [], floors = []; for (let y = 0; y < z.H; y++) for (let x = 0; x < W; x++) { all.push([x, y]); if (z.grid[y * W + x] === 1) floors.push([x, y]); }
  const ftex = z.id === 'barrens' || z.id === 'weald' || z.id === 'steppe' ? 'rock' : z.id === 'saltreach' || z.id === 'stillhold' ? 'flag' : z.id === 'town' ? 'dirt' : z.id === 'wild' ? 'mud' : 'flag';
  const fm = M('floor_' + ftex + z.id, { tex: ftex, color: ZONE_TINT[z.id] ? ZONE_TINT[z.id].floor : z.id === 'sanctum' ? '#9aa890' : z.id === 'chapel' ? '#9ab4b8' : z.id === 'rift' ? '#a898c0' : z.id === 'saltreach' ? '#e0d8c8' : z.id === 'barrens' ? '#f0e8d8' : z.id.startsWith('glass') ? '#b8ccd8' : z.id === 'throne' ? '#c8dce8' : '#ffffff', rough: z.id === 'chapel' ? 0.45 : 0.95, ns: 1.2 });
  // under-floor for decor-blocked tiles in dungeon too (pillars stand on floor)
  const floorTiles = isDun ? all.filter(([x, y]) => { if (z.grid[y * W + x] === 1) return true; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (isWalk(z, x + dx, y + dy)) return true; return false; }) : all;
  const floor = new THREE.Mesh(quadGeo(floorTiles, 0, 4), fm); floor.receiveShadow = true; grp.add(floor);
  // decor that blocks tiles but should not become walls in dungeons
  z.decorBlocked = new Set();
  if (isDun) { [...z.spec.decor, ...z.spec.objects].forEach(d => { if (['pillar', 'shrine', 'chest', 'stairsdown', 'brazier'].includes(d.k) || d.prop === 'stairsdown') z.decorBlocked.add(wt(d.z) * W + wt(d.x)); });
    z.spec.objects.filter(o => o.prop === 'stairsdown').forEach(o => { for (let dx = -1; dx <= 1; dx++) z.decorBlocked.add((wt(o.z) - 1) * W + wt(o.x) + dx); });
    const wm = [M('wall' + z.id, { tex: 'brick', color: ZONE_TINT[z.id] ? ZONE_TINT[z.id].wall : z.id === 'sanctum' ? '#8a9a80' : z.id === 'chapel' ? '#8a9ea4' : z.id === 'rift' ? '#8a7aa8' : z.id.startsWith('glass') || z.id === 'throne' ? '#b8c8d4' : '#b0a898', occ: true, ns: 1.4 }), M('walltop', { color: '#0e0c0b', rough: 1, occ: true })];
    const wall = new THREE.Mesh(wallGeo(z, 3.4), wm); wall.castShadow = true; wall.receiveShadow = true; grp.add(wall);
  }
  // instanced trees and rocks
  const trees = z.spec.decor.filter(d => d.k === 'tree'), rocks = z.spec.decor.filter(d => d.k === 'rock');
  const inst = (all, g, m) => { if (!all.length) return; const ch = new Map(); for (const d of all) { const k = Math.floor(d.x / 20) + ',' + Math.floor(d.z / 20); (ch.get(k) || ch.set(k, []).get(k)).push(d); } // chunked so the camera frustum can skip off-screen trees
    for (const list of ch.values()) { const im = new THREE.InstancedMesh(g, m, list.length); const o = new THREE.Object3D(); list.forEach((d, i) => { o.position.set(d.x, 0, d.z); o.rotation.set(0, d.rot || 0, 0); o.scale.setScalar(d.s || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; grp.add(im); } };
  inst(trees, treeGeo(), M('treeM' + (z.id === 'weald' ? 'w' : z.id === 'steppe' ? 's' : ''), { tex: z.id === 'weald' ? 'rock' : 'wood', color: z.id === 'weald' ? '#8e8c82' : z.id === 'barrens' ? '#c8c0b0' : z.id === 'steppe' ? '#1e1614' : '#4a3a2e', occ: true }));
  inst(rocks, rockGeo(), M('rockM' + (z.id === 'weald' ? 'w' : z.id === 'steppe' ? 's' : ''), { tex: 'rock', color: z.id === 'barrens' ? '#d8d2c4' : z.id === 'weald' ? '#7a8070' : z.id === 'steppe' ? '#3a2e2a' : '#8a847a', occ: true, flat: true }));
  const pals = z.spec.decor.filter(d => d.k === 'palisade'); if (pals.length) { buildProp('palisade'); inst(pals, GEO.pal, M('wood', { tex: 'wood', color: '#8a6a4a', occ: true })); }
  for (const d of z.spec.decor) { if (['tree', 'rock', 'palisade'].includes(d.k)) continue; const p = buildProp(d.k, d); p.position.set(d.x, 0, d.z); p.rotation.y = d.rot || 0; grp.add(p); if (p.userData.flame) z.flames.push({ x: d.x, z: d.z, y: p.userData.lightY || 2, ph: Math.random() * 10, big: d.k === 'campfire' || d.k === 'forge' }); collectFlames(p, z); }
  for (const t of z.spec.torches) { const p = buildProp('torch'); p.position.set(t.x, 0, t.z); p.rotation.y = t.rot; if (t.free) { const pole = buildProp('torchpole'); pole.position.set(t.x, 0, t.z); grp.add(pole); collectFlames(pole, z); z.flames.push({ x: t.x, z: t.z, y: 2.5, ph: Math.random() * 10 }); continue; } grp.add(p); collectFlames(p, z); const fx = t.x + Math.sin(t.rot) * 0.25, fz = t.z + Math.cos(t.rot) * 0.25; z.flames.push({ x: fx, z: fz, y: 2.4, ph: Math.random() * 10 }); }
  freezeStatic(grp, z); z.built = true;
}
function collectFlames(p, z) { p.traverse(o => { if (o.isSprite && (o.userData.flame || o.userData.glow)) (z.flameSprites || (z.flameSprites = [])).push(o); }); }
const ZONE_LIGHT = {
  town: { hemi: [0x9aa4c8, 0x4a3828, 1.5], sun: [0xb8c4ff, 1.6], fog: [0x0c0e16, 0.017], plight: [0xffc890, 5, 14], bg: 0x07080c },
  wild: { hemi: [0x7a88b8, 0x2a2014, 1.6], sun: [0xa5b8f0, 1.7], fog: [0x0b0d14, 0.016], plight: [0xffc890, 10, 15], bg: 0x06070a },
  oss1: { hemi: [0x5a4e66, 0x140a0a, 0.45], sun: [0x8070a0, 0.12], fog: [0x050405, 0.03], plight: [0xffb880, 26, 17], bg: 0x020202 },
  oss2: { hemi: [0x504870, 0x100814, 0.42], sun: [0x7060a0, 0.1], fog: [0x040306, 0.032], plight: [0xffb880, 26, 17], bg: 0x020202 },
  saltreach: { hemi: [0xb8c0d0, 0x5a5040, 1.55], sun: [0xfff0d8, 1.8], fog: [0x141418, 0.015], plight: [0xffc890, 5, 14], bg: 0x0a0a0c },
  barrens: { hemi: [0xc0c4cc, 0x5a5040, 1.5], sun: [0xfff4e0, 1.9], fog: [0x18161a, 0.014], plight: [0xffc890, 8, 15], bg: 0x0c0b0c },
  glass1: { hemi: [0x5a7a90, 0x0a1018, 0.5], sun: [0x8ab0d0, 0.15], fog: [0x04070a, 0.028], plight: [0xc8e4ff, 26, 17], bg: 0x020406 },
  glass2: { hemi: [0x50708a, 0x080e16, 0.48], sun: [0x7aa0c8, 0.12], fog: [0x03060a, 0.03], plight: [0xc8e4ff, 26, 17], bg: 0x020406 },
  throne: { hemi: [0x7a98b0, 0x101820, 0.65], sun: [0xa8d0f0, 0.5], fog: [0x040810, 0.024], plight: [0xd0e8ff, 22, 17], bg: 0x030508 },
  rift: { hemi: [0x6a4a90, 0x140a20, 0.55], sun: [0xa080d0, 0.2], fog: [0x07040c, 0.028], plight: [0xd8b0ff, 24, 17], bg: 0x040208 },
  chapel: { hemi: [0x4a6a80, 0x0a1418, 0.5], sun: [0x7aa0c0, 0.15], fog: [0x03070a, 0.03], plight: [0xc0e0ff, 24, 17], bg: 0x020406 },
  sanctum: { hemi: [0x5a7050, 0x140c0a, 0.6], sun: [0x90c080, 0.45], fog: [0x050805, 0.026], plight: [0xffc090, 22, 17], bg: 0x030403 },
};
function applyZoneLighting(id) {
  const L = ZONE_LIGHT[id]; hemi.color.setHex(L.hemi[0]); hemi.groundColor.setHex(L.hemi[1]); hemi.intensity = L.hemi[2];
  sun.color.setHex(L.sun[0]); sun.intensity = L.sun[1]; scene.fog.color.setHex(L.fog[0]); scene.fog.density = L.fog[1]; scene.background.setHex(L.bg);
  playerLight.color.setHex(L.plight[0]); playerLight.intensity = L.plight[1]; playerLight.distance = L.plight[2]; playerLight.userData.base = L.plight[1];
}
