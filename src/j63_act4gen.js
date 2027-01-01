// ===================== v66: Act IV gets its own ground =====================
// The Scorched Steppe is cut by rivers of lava, crossed on stone bridges, with burning cracks and ember rain.
// The Molten Undercroft gets causeways over lava chasms and forge halls split by lava channels.
// Three new monsters: the Cinder Golem (explodes when it dies), the Slag Crawler (leaves burning slag behind)
// and the Ash Wraith (fades out and comes back behind you). Everything is seeded, so co-op players see the same map.
const A4G = {
  ZS: new Set(['steppe', 'forge1', 'forge2']),
  lvl(z) { const d = (DIFFS[(G.player && G.player.difficulty) || 0] || DIFFS[0]); return { lv: ((ZONES[z.id].mlvl || [30])[0]) + (d.lvl || 0), k: d.dmg || 1 }; },
  protect(z) { const W = z.W, P = new Uint8Array(W * z.H), S = z.spec, mark = (wx, wz, r) => { const cx = wt(wx), cy = wt(wz); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = cx + dx, Y = cy + dy; if (X >= 0 && Y >= 0 && X < W && Y < z.H) P[Y * W + X] = 1; } };
    for (const o of S.objects) mark(o.x, o.z, o.k === 'exit' || o.k === 'waypoint' ? 5 : 2); for (const n of S.npcs) mark(n.x, n.z, 2); for (const e of Object.values(z.entries)) if (e) mark(e[0], e[1], 3); return P; },
  startTile(z) { for (const e of Object.values(z.entries)) { if (!e) continue; const x = wt(e[0]), y = wt(e[1]); if (isWalk(z, x, y)) return [x, y]; } for (let i = 0; i < z.grid.length; i++) if (z.grid[i] === 1) return [i % z.W, (i / z.W) | 0]; return [1, 1]; },
  reach(z) { const s = this.startTile(z); return floodFrom(z, s[0], s[1]); },
  // after carving: packs and loose decor that ended up off the floor are moved to the nearest floor or dropped
  tidy(z) { const W = z.W, S = z.spec, near = (wx, wz) => { const cx = wt(wx), cy = wt(wz); if (isWalk(z, cx, cy)) return null; for (let r = 1; r <= 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; if (isWalk(z, cx + dx, cy + dy)) return [tw(cx + dx), tw(cy + dy)]; } return false; };
    S.packs = S.packs.filter(P => { const n = near(P.x, P.z); if (n === null) return true; if (!n) return false; P.x = n[0]; P.z = n[1]; return true; });
    S.decor = S.decor.filter(d => { const i = wt(d.z) * W + wt(d.x); return z.grid[i] !== 2; });
    S.objects = S.objects.filter(o => { const i = wt(o.z) * W + wt(o.x); return z.grid[i] !== 2 || o.k === 'exit' || o.k === 'waypoint'; }); },
  // ---- the Scorched Steppe: two lava rivers running north to south, bridged where the road crosses ----
  steppe(z) {
    const W = z.W, H = z.H, r = RNG((G.seed || 1) * 97 + 4241), prot = this.protect(z), lava = z._lava = new Set(), bridges = z._bridges = [];
    const before = this.reach(z); let nFloor = 0; for (let i = 0; i < W * H; i++) if (before[i]) nFloor++;
    const rivers = [];
    for (let k = 0; k < 2; k++) {
      const x0 = Math.round(W * (k ? 0.64 : 0.34) + (r() - 0.5) * 10), A = 3 + r() * 4, f = 0.07 + r() * 0.06, ph = r() * TAU, cols = [];
      for (let y = 0; y < H; y++) { const x = Math.round(x0 + Math.sin(y * f + ph) * A + Math.sin(y * 0.23 + ph * 2) * 1.2); cols.push(x);
        for (let dx = 0; dx < 2; dx++) { const X = x + dx, i = y * W + X; if (X > 0 && X < W - 1 && z.grid[i] === 1 && !prot[i]) { z.grid[i] = 2; lava.add(i); } } }
      rivers.push(cols);
    }
    // bridges: wherever a river cuts the floor in two, lay a stone bridge two tiles wide
    const bridgeAt = (cols, y) => { const x = cols[y], t = []; for (const yy of [y, y + 1]) for (let X = x - 1; X <= x + 2; X++) { const i = yy * W + X; if (lava.has(i)) t.push(i); } if (!t.length) return false; t.forEach(i => { z.grid[i] = 1; lava.delete(i); }); bridges.push({ x0: x, x1: x + 1, y0: y, y1: y + 1, dir: 'h' }); return true; };
    const sideOK = (cols, y) => { const x = cols[y]; return y > 2 && y < H - 3 && isWalk(z, x - 1, y) && isWalk(z, x + 2, y) && isWalk(z, x - 1, y + 1) && isWalk(z, x + 2, y + 1) && lava.has(y * W + x) && lava.has((y + 1) * W + x); };
    for (let guard = 0; guard < 24; guard++) {
      const seen = this.reach(z); let lost = 0; for (let i = 0; i < W * H; i++) if (z.grid[i] === 1 && !seen[i]) lost++; if (!lost) break;
      let best = null, bd = 1e9; rivers.forEach((cols, ri) => { for (let y = 3; y < H - 4; y++) { if (!sideOK(cols, y)) continue; const a = seen[y * W + cols[y] - 1], b = seen[y * W + cols[y] + 2]; if (a === b) continue; if (bridges.some(B => Math.abs(B.y0 - y) < 6 && Math.abs(B.x0 - cols[y]) < 4)) continue; const d = Math.abs(y - H / 2) + r() * 20; if (d < bd) { bd = d; best = [cols, y]; } } });
      if (!best) break; bridgeAt(best[0], best[1]);
    }
    // a second crossing on each river where there is room, so the map is not a single corridor
    rivers.forEach(cols => { for (let t = 0; t < 30; t++) { const y = 6 + Math.floor(r() * (H - 12)); if (!sideOK(cols, y) || bridges.some(B => Math.abs(B.y0 - y) < 12 && Math.abs(B.x0 - cols[y]) < 4)) continue; bridgeAt(cols, y); break; } });
    // anything still cut off: the lava there goes back to stone, and leftover islands are closed
    let seen = this.reach(z); for (let i = 0; i < W * H; i++) if (z.grid[i] === 1 && !seen[i]) { const x = i % W, y = (i / W) | 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const j = (y + dy) * W + x + dx; if (lava.has(j)) { z.grid[j] = 1; lava.delete(j); } } }
    seen = this.reach(z); for (let i = 0; i < W * H; i++) if (z.grid[i] === 1 && !seen[i]) z.grid[i] = 0;
    this.tidy(z);
    // skulls and ash on the banks, cracks that burst into flame
    const floor = []; for (let i = 0; i < W * H; i++) if (z.grid[i] === 1 && !prot[i]) floor.push(i);
    for (let n = 0; n < 26; n++) { const i = floor[Math.floor(r() * floor.length)]; z.spec.decor.push({ k: 'bones', x: tw(i % W) + (r() - 0.5), z: tw((i / W) | 0) + (r() - 0.5), rot: r() * 6 }); }
    this.cracks(z, floor, r, 34);
  },
  // ---- the Molten Undercroft: corridors become causeways over a lava chasm, big halls get a lava channel and a bridge ----
  forge(z) {
    const W = z.W, H = z.H, r = RNG((G.seed || 1) * 89 + (z.id === 'forge2' ? 733 : 211)), prot = this.protect(z), lava = z._lava = new Set(), bridges = z._bridges = [], rooms = z.rooms || [];
    const inRoom = (x, y, pad) => rooms.some(o => x >= o.x - pad && x < o.x + o.w + pad && y >= o.y - pad && y < o.y + o.h + pad);
    const cell = new Map(), pickCell = (x, y) => { const k = (x / 10 | 0) + ',' + (y / 10 | 0); if (!cell.has(k)) cell.set(k, r() < 0.6); return cell.get(k); };
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { if (z.grid[y * W + x] !== 1 || inRoom(x, y, 0) || !pickCell(x, y)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy, i = Y * W + X; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; if (z.grid[i] === 0 && !inRoom(X, Y, 1) && !prot[i]) { z.grid[i] = 2; lava.add(i); } } }
    const chans = [];
    rooms.forEach((o, ri) => { if (ri === 0 || (o.w < 8 && o.h < 8) || r() > 0.7) return; const hasObj = z.spec.objects.some(b => (b.k === 'exit' || b.k === 'waypoint') && wt(b.x) >= o.x - 1 && wt(b.x) <= o.x + o.w && wt(b.z) >= o.y - 1 && wt(b.z) <= o.y + o.h); if (hasObj) return;
      const vert = o.w >= o.h, t = [], B = vert ? { x0: o.cx - 1, x1: o.cx, y0: o.cy - 1, y1: o.cy, dir: 'h' } : { x0: o.cx - 1, x1: o.cx, y0: o.cy - 1, y1: o.cy, dir: 'v' };
      if (vert) { for (let y = o.y; y < o.y + o.h; y++) for (const x of [o.cx - 1, o.cx]) if (y < o.cy - 1 || y > o.cy) t.push(y * W + x); }
      else { for (let x = o.x; x < o.x + o.w; x++) for (const y of [o.cy - 1, o.cy]) if (x < o.cx - 1 || x > o.cx) t.push(y * W + x); }
      const cut = t.filter(i => z.grid[i] === 1 && !prot[i]); if (cut.length < t.length * 0.8) return; cut.forEach(i => { z.grid[i] = 2; lava.add(i); }); chans.push({ cut, B }); bridges.push(B); });
    // keep every floor tile reachable: undo channels, then causeway lava, if anything got cut off
    const lostN = () => { const seen = this.reach(z); let n = 0; for (let i = 0; i < W * H; i++) if (z.grid[i] === 1 && !seen[i]) n++; return n; };
    if (lostN()) { for (const c of chans) { c.cut.forEach(i => { z.grid[i] = 1; lava.delete(i); }); bridges.splice(bridges.indexOf(c.B), 1); if (!lostN()) break; } }
    this.tidy(z);
    const floor = []; rooms.forEach((o, ri) => { if (ri === 0) return; for (let y = o.y + 1; y < o.y + o.h - 1; y++) for (let x = o.x + 1; x < o.x + o.w - 1; x++) { const i = y * W + x; if (z.grid[i] === 1 && !prot[i]) floor.push(i); } });
    this.cracks(z, floor, r, 22);
  },
  cracks(z, floor, r, n) { const W = z.W, list = z._cracks = []; for (let k = 0; k < n * 4 && list.length < n && floor.length; k++) { const i = floor[Math.floor(r() * floor.length)], x = tw(i % W), y = tw((i / W) | 0); if (list.some(c => Math.hypot(c.x - x, c.z - y) < 7)) continue; list.push({ x, z: y, rot: r() * TAU, t: 2 + r() * 8 }); } },
  // ---- looks: one mesh for the lava, one for bridges, one for the cracks ----
  tex: null,
  lavaTex() { if (this.tex) return this.tex; const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), r = RNG(5);
    c.fillStyle = '#7a1a04'; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) { const x = r() * S, y = r() * S, rr = 6 + r() * 18, g = c.createRadialGradient(x, y, 0, x, y, rr), hot = r() < 0.5; g.addColorStop(0, hot ? 'rgba(255,220,90,.95)' : 'rgba(255,120,20,.8)'); g.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { c.save(); c.translate(ox, oy); c.fillRect(x - rr, y - rr, rr * 2, rr * 2); c.restore(); } }
    c.strokeStyle = 'rgba(30,6,2,.75)'; c.lineWidth = 2.2; for (let i = 0; i < 16; i++) { let x = r() * S, y = r() * S; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; c.lineTo(x, y); } c.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; return this.tex = t; },
  build(z) {
    if (!z.group || z._a4On) return; z._a4On = true; const W = z.W;
    if (z._lava && z._lava.size) { const P = [], U = [], y = 0.035, e = 0.02; for (const i of z._lava) { const x = (i % W) * T, zz = ((i / W) | 0) * T, a = [x - e, zz - e], b = [x + T + e, zz + T + e];
        P.push(a[0], y, a[1], a[0], y, b[1], b[0], y, b[1], a[0], y, a[1], b[0], y, b[1], b[0], y, a[1]); const s = 0.22; U.push(a[0] * s, a[1] * s, a[0] * s, b[1] * s, b[0] * s, b[1] * s, a[0] * s, a[1] * s, b[0] * s, b[1] * s, b[0] * s, a[1] * s); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.lavaTex(), color: 0xffffff })); m.name = 'lava'; m.matrixAutoUpdate = false; z.group.add(m); z._lavaMesh = m;
      z._lavaArr = [...z._lava]; }
    if (z._bridges && z._bridges.length) { const box = geo('a4box', () => new THREE.BoxGeometry(1, 1, 1)), n = z._bridges.length * 3, im = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ color: 0x4a3c34 }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(); let k = 0;
      for (const B of z._bridges) { const x0 = B.x0 * T, x1 = (B.x1 + 1) * T, z0 = B.y0 * T, z1 = (B.y1 + 1) * T, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = B.dir === 'h';
        const L = h ? (x1 - x0) + 1.2 : (z1 - z0) + 1.2, Wd = h ? (z1 - z0) : (x1 - x0);
        m4.compose(v.set(cx, 0.05, cz), q, s.set(h ? L : Wd, 0.14, h ? Wd : L)); im.setMatrixAt(k++, m4);
        for (const sd of [-1, 1]) { m4.compose(v.set(h ? cx : cx + sd * (Wd / 2 - 0.12), 0.32, h ? cz + sd * (Wd / 2 - 0.12) : cz), q, s.set(h ? L : 0.22, 0.5, h ? 0.22 : L)); im.setMatrixAt(k++, m4); } }
      im.count = k; im.receiveShadow = true; im.castShadow = false; im.name = 'a4bridge'; z.group.add(im); }
    if (z._cracks && z._cracks.length) { const pg = geo('a4crack', () => new THREE.PlaneGeometry(1, 0.16).rotateX(-Math.PI / 2)), n = z._cracks.length * 4, im = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0xff6a18, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(); let k = 0;
      for (const c of z._cracks) { let x = c.x, y = c.z, a = c.rot; for (let j = 0; j < 4; j++) { const L = 0.6 + ((j * 7 + c.rot * 10) % 1) * 0.7; const mx = x + Math.cos(a) * L / 2, my = y + Math.sin(a) * L / 2; e.set(0, -a, 0); q.setFromEuler(e); m4.compose(v.set(mx, 0.045, my), q, s.set(L, 1, 1 + (j === 0 ? 0.6 : 0))); im.setMatrixAt(k++, m4); x += Math.cos(a) * L; y += Math.sin(a) * L; a += (j % 2 ? 0.9 : -0.8); } }
      im.count = k; z.group.add(im); z._crackMesh = im; }
  },
  // ---- hazards ----
  emberT: 6, emitT: 0, trail: [], trailT: 0,
  tick(dt) {
    const z = G.zone, p = G.player; if (!z || !p || p.dead || inTitle) return;
    if (z._lavaMesh) { const t = z._lavaMesh.material.map; t.offset.x = (t.offset.x + dt * 0.018) % 1; t.offset.y = (t.offset.y + dt * 0.007) % 1;
      this.emitT -= dt; if (this.emitT <= 0 && z._lavaArr.length) { this.emitT = 0.08; for (let k = 0; k < 3; k++) { const i = z._lavaArr[Math.floor(Math.random() * z._lavaArr.length)], x = tw(i % z.W) + rnd(-0.8, 0.8), y = tw((i / z.W) | 0) + rnd(-0.8, 0.8); if (Math.abs(x - p.x) > 18 || Math.abs(y - p.z) > 18) continue; FX.add.emit(x, 0.15, y, rnd(-0.3, 0.3), rnd(1.2, 2.6), rnd(-0.3, 0.3), Math.random() < 0.5 ? 0xffa030 : 0xff5a10, rnd(0.12, 0.25), rnd(0.8, 1.5), 0, 0.2); } } }
    if (z._crackMesh) z._crackMesh.material.opacity = 0.55 + 0.3 * Math.sin(G.time * 3.1);
    const { lv, k } = A4G.ZS.has(z.id) ? this.lvl(z) : { lv: 0, k: 1 };
    if (z._cracks) for (const c of z._cracks) { if (Math.abs(c.x - p.x) > 16 || Math.abs(c.z - p.z) > 16) continue; c.t -= dt; if (c.t > 0) continue; c.t = rnd(6, 11); const X = c.x, Z = c.z;
      FX.telegraph(X, Z, 1.7, 1.0, 0xff5a10, () => { if (G.zone !== z) return; FX.burst(X, 0.4, Z, 0xff7a20, 36, 6, { size: 0.45 }); for (let j = 0; j < 18; j++) FX.add.emit(X + rnd(-0.6, 0.6), 0.2, Z + rnd(-0.6, 0.6), rnd(-0.5, 0.5), rnd(5, 9), rnd(-0.5, 0.5), j % 2 ? 0xffc040 : 0xff5a10, rnd(0.3, 0.55), rnd(0.5, 0.9), 0, 0.3); AudioSys.play('fire', 0.4, X, Z);
        if (Math.hypot(p.x - X, p.z - Z) < 1.7) damagePlayer({ fire: Math.round(irnd(lv * 2, lv * 3.5) * k) }, null); }); }
    if (z.id === 'steppe') { this.emberT -= dt; if (this.emberT <= 0) { this.emberT = rnd(10, 15); for (let j = 0; j < 3; j++) { const a = Math.random() * TAU, d = j ? rnd(2, 4.5) : rnd(0, 1.2), X = p.x + Math.cos(a) * d, Z = p.z + Math.sin(a) * d;
        FX.telegraph(X, Z, 1.9, 1.3 + j * 0.2, 0xff7a20, () => { if (G.zone !== z) return; FX.add.emit(X + 2, 9, Z - 2, -12, -40, 12, 0xff7a20, 0.9, 0.22, 0, 0); FX.burst(X, 0.4, Z, 0xff7a20, 40, 6, { size: 0.45 }); FX.ring(X, Z, 0xff7a20, 1.9, 0.35); FX.decal && FX.decal(X, Z, 'scorch'); AudioSys.play('boom', 0.45, X, Z);
          if (Math.hypot(p.x - X, p.z - Z) < 1.9) damagePlayer({ fire: Math.round(irnd(lv * 2.5, lv * 4) * k), phys: Math.round(lv * k) }, null); }); } } }
    // slag trails
    if (this.trail.length) { this.trailT -= dt; const hit = this.trail.some(s => s.zone === z && Math.hypot(s.x - p.x, s.z - p.z) < 0.75); for (let i = this.trail.length - 1; i >= 0; i--) { const s = this.trail[i]; s.t -= dt; if (s.t <= 0 || s.zone !== z) this.trail.splice(i, 1); }
      if (hit && this.trailT <= 0) { this.trailT = 0.5; const L = this.trail.find(s => s.zone === z && Math.hypot(s.x - p.x, s.z - p.z) < 0.75); damagePlayer({ fire: Math.max(1, Math.round(L.dmg)) }, null); } }
    this.drawTrail();
  },
  trailMesh: null,
  drawTrail() { const z = G.zone; if (!z || !z.group) return; let im = this.trailMesh; if (!im) { im = this.trailMesh = new THREE.InstancedMesh(geo('a4disc', () => new THREE.CircleGeometry(0.6, 14).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: 0xff5a10, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }), 48); im.frustumCulled = false; }
    if (im.parent !== z.group) z.group.add(im); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(); let k = 0;
    for (const t of this.trail) { if (t.zone !== z || k >= 48) continue; const f = Math.min(1, t.t / 1.2) * (0.85 + 0.15 * Math.sin(G.time * 9 + t.x)); m4.compose(v.set(t.x, 0.05, t.z), q, s.set(f, 1, f)); im.setMatrixAt(k++, m4); }
    im.count = k; im.instanceMatrix.needsUpdate = true; },
};
// ---- monsters ----
Object.assign(MONSTERS, {
  cindergolem: { name: 'Cinder Golem', type: 'Construct', model: 'cindergolem', life: 50, dmg: [9, 17], fireHit: [5, 10], ar: 95, def: 55, spd: 2.0, xp: 80, range: 2.0, cd: 1.8, style: 'slash', res: { fire: 90, phys: 20, pois: 75, cold: -25 }, ai: 'melee', rad: 0.75 },
  slagcrawler: { name: 'Slag Crawler', type: 'Beast', model: 'slagcrawler', life: 18, dmg: [4, 9], fireHit: [3, 7], ar: 90, def: 18, spd: 4.9, xp: 48, range: 1.3, cd: 0.9, style: 'claw', res: { fire: 80, pois: 25, cold: -30 }, ai: 'melee', rad: 0.45 },
  ashwraith: { name: 'Ash Wraith', type: 'Spirit', model: 'ashwraith', life: 22, dmg: [5, 11], fireHit: [4, 9], ar: 110, def: 15, spd: 3.6, xp: 64, range: 1.5, cd: 1.2, style: 'claw', res: { fire: 60, phys: 30, cold: -20 }, ai: 'melee', rad: 0.45 },
});
Object.assign(MODEL_PRESETS, {
  cindergolem: { scale: 1.45, bulk: 1.9, skin: '#2a1a14', skinTex: 'rock', cloth: '#140a06', cloth2: '#100806', hunch: 0.3, eyes: '#ffb030', bareArms: true, armLen: 1.3, claws: true, head: 'horns', crystals: '#ff8a20' },
  ashwraith: { float: true, cloth: '#2a2420', robec: '#1e1814', head: 'cowl', hoodc: '#241e1a', skin: '#8a7a70', eyes: '#ff9a40', lantern: true, armLen: 1.2, claws: true },
});
Object.assign(KK.MAP, { cindergolem: { src: 'Skeleton_Golem', h: 2.7, keep: ['Skeleton_Golem_Head'], tint: '#5a3e34', eyes: 0xff7a20, skel: true, headS: 1, slim: true } });
KK.byPreset = null;
buildModel = wrap(buildModel, function (orig, key) { if (key === 'slagcrawler') return buildQuadruped({ color: '#2a1008', scale: 0.95, spines: true }); return orig(key); });
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o) { const m = orig(z, kind, x, y, lvl, o);
  try { const col = { cindergolem: 0xff6a10, slagcrawler: 0xff4a08, ashwraith: 0xffa050 }[kind]; if (col && m.rig && m.rig.root) { const s = glowSprite(col, kind === 'cindergolem' ? 2 : 1.2, m.rig.root, 0); s.position.set(0, kind === 'cindergolem' ? 1.3 : 0.6, 0.1); s.material.opacity = kind === 'ashwraith' ? 0.25 : 0.4; } } catch (e) { }
  return m; });
// more kinds in the Act IV mix
Object.assign(A4_KINDS, {
  steppe: [['ashwalker', 0.22], ['pyrehound', 0.42], ['cinderwitch', 0.56], ['magmaborn', 0.68], ['slagcrawler', 0.83], ['ashwraith', 0.93], ['cindergolem', 1]],
  forge1: [['magmaborn', 0.22], ['ashwalker', 0.4], ['cinderwitch', 0.54], ['pyrehound', 0.64], ['cindergolem', 0.81], ['slagcrawler', 0.92], ['ashwraith', 1]],
  forge2: [['magmaborn', 0.2], ['cinderwitch', 0.36], ['ashwalker', 0.5], ['ashwraith', 0.68], ['cindergolem', 0.84], ['slagcrawler', 0.94], ['pyrehound', 1]],
});
RIFT_THEMES.forge.kinds.push('cindergolem', 'slagcrawler', 'ashwraith');
evKinds = wrap(evKinds, function (orig) { const r = orig(); return A4_KINDS[G.zone && G.zone.id] ? [...r, 'cindergolem', 'slagcrawler', 'ashwraith'] : r; });
updateMonster = wrap(updateMonster, function (orig, m, dt) {
  const x0 = m.x, z0 = m.z, r = orig(m, dt);
  try { if (m.dead) return r; const p = G.player;
    if (m.kind === 'slagcrawler' && m.state !== 'idle') { m._slT = (m._slT || 0) - dt; if (m._slT <= 0 && Math.hypot(m.x - x0, m.z - z0) > 0.01) { m._slT = 0.32; const { lv, k } = A4G.ZS.has(G.zone.id) ? A4G.lvl(G.zone) : { lv: m.lvl, k: 1 }; A4G.trail.push({ x: m.x, z: m.z, t: 4, zone: G.zone, dmg: Math.max(m.lvl, lv) * 0.8 * k }); if (A4G.trail.length > 90) A4G.trail.shift(); } }
    if (m.kind === 'ashwraith' && !m.puppet && m.state === 'chase' && m.busy <= 0 && !(m.status && m.status.stun > 0)) { m._blT = (m._blT ?? rnd(2.5, 5)) - dt; const d = Math.hypot(p.x - m.x, p.z - m.z);
      if (m._blT <= 0 && d > 2.5 && d < 13) { m._blT = rnd(6, 9); const ux = (p.x - m.x) / d, uz = (p.z - m.z) / d;
        for (const dd of [2.2, 1.8, 2.8]) { const X = p.x + ux * dd, Z = p.z + uz * dd; if (!circleFree(X, Z, m.rad)) continue; FX.burst(m.x, 1.2, m.z, 0x3a3430, 40, 4, { size: 0.5, normal: true }); FX.burst(m.x, 1.2, m.z, 0xff8a40, 16, 3, { size: 0.3 }); m.x = X; m.z = Z; m.rot = Math.atan2(p.x - X, p.z - Z); FX.burst(X, 1.2, Z, 0x3a3430, 40, 4, { size: 0.5, normal: true }); FX.burst(X, 1.2, Z, 0xff8a40, 16, 3, { size: 0.3 }); AudioSys.play('tele', 0.5, X, Z); m.busy = 0.55; m.busyMax = 0.55; m.cd = Math.max(m.cd, 0.55); m._fadeT = 0.45; break; } } }
    if (m._fadeT > 0 && m.mesh) { m._fadeT -= dt; const k = 1 - Math.max(0, m._fadeT) / 0.45; m.mesh.scale.setScalar(0.3 + 0.7 * k); if (m._fadeT <= 0) m.mesh.scale.setScalar(1); }
  } catch (e) { console.warn('a4 mon', e); }
  return r; });
killMonster = wrap(killMonster, function (orig, m, src) { const was = !m.dead; const r = orig(m, src);
  try { if (was && m.kind === 'cindergolem') { const zone = G.zone, X = m.x, Z = m.z, lv = m.lvl, p = G.player, dk = (DIFFS[(p && p.difficulty) || 0] || DIFFS[0]).dmg || 1; AudioSys.play('fire', 0.6, X, Z);
      FX.telegraph(X, Z, 3, 1.2, 0xff4a10, () => { if (G.zone !== zone) return; FX.burst(X, 1, Z, 0xff7a20, 90, 9, { size: 0.6 }); FX.burst(X, 0.5, Z, 0x2a1a10, 40, 6, { normal: true, size: 0.5, grav: 10 }); FX.ring(X, Z, 0xff5a10, 3.3, 0.5); FX.decal && FX.decal(X, Z, 'scorch'); AudioSys.play('boom', 0.8, X, Z); G.shake = Math.max(G.shake || 0, 0.35);
        if (Math.hypot(p.x - X, p.z - Z) < 3) damagePlayer({ fire: Math.round(irnd(lv * 2, lv * 3.5) * dk), phys: Math.round(lv * 0.5 * dk) }, null); G.summons.forEach(s => { if (!s.dead && Math.hypot(s.x - X, s.z - Z) < 3) damageAlly(s, { fire: lv * 4 }, null); }); }); } } catch (e) { console.warn('golem', e); }
  return r; });
// ---- hooks into generation and building ----
genSanctum = wrap(genSanctum, function (orig, z) { const r = orig(z); try { if (z.id === 'steppe') A4G.steppe(z); else if (z.id === 'forge1' || z.id === 'forge2') A4G.forge(z); } catch (e) { console.warn('a4gen', e); } return r; });
buildZone = wrap(buildZone, function (orig, z) { orig(z); try { A4G.build(z); } catch (e) { console.warn('a4build', e); } });
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { A4G.tick(dt); } catch (e) { console.warn('a4tick', e); } return r; });
window.__A4G = A4G;
