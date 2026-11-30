// ===================== v29: softer map borders, waygates set inside the map, and bounty-style side quests =====================
const OUTDOOR = new Set(['town', 'wild', 'saltreach', 'barrens', 'stillhold', 'weald', 'emberfall', 'steppe']);
// ---- move edge exits inward, wall off the strip behind them with trees and stones ----
generateZone = wrap(generateZone, function (orig, id) {
  const z = orig(id); if (!OUTDOOR.has(id)) return z;
  try {
    const W = z.W, r = RNG(G.seed * 31 + W);
    for (const o of z.spec.objects) {
      if (o.k !== 'exit' || o.prop) continue;
      const tx = wt(o.x), ty = wt(o.z); let dx = 0, dy = 0;
      if (tx < 4) dx = 1; else if (tx > W - 5) dx = -1; else if (ty < 4) dy = 1; else if (ty > W - 5) dy = -1; else continue;
      const shift = z.id === 'town' || z.id === 'saltreach' || z.id === 'stillhold' || z.id === 'emberfall' ? 2 : 5;
      const ox = o.x, oz = o.z; o.x += dx * shift * T; o.z += dy * shift * T; o.gate = [dx, dy];
      // block the strip between the gate and the old edge
      const gx = wt(o.x), gy = wt(o.z);
      for (let a = -5; a <= 5; a++) for (let s = 1; s <= shift + 3; s++) {
        const X = dx ? gx - dx * s : gx + a, Y = dy ? gy - dy * s : gy + a; if (X < 0 || Y < 0 || X >= W || Y >= W) continue;
        if (Math.abs(a) <= 1 && s === 1) { setT(z, X, Y, 0); continue; }
        if (z.grid[Y * W + X] !== 1 && Math.abs(a) > 3) continue;
        setT(z, X, Y, 0); if (r() < 0.75) z.spec.decor.push({ k: r() < 0.7 ? 'tree' : 'rock', x: X * T + T / 2 + (r() - 0.5) * 1.2, z: Y * T + T / 2 + (r() - 0.5) * 1.2, rot: r() * TAU, s: 0.8 + r() * 0.6 });
      }
      // keep the gate tile walkable and open a clear lane inward from it
      for (let s = 0; s <= 6; s++) for (let a = -1; a <= 1; a++) setT(z, dx ? gx + dx * s : gx + a, dy ? gy + dy * s : gy + a, 1);
      // anyone arriving through this gate appears a few steps inside it, never behind it
      const ax = (gx + dx * 3.5 + (dx ? 0 : 0.5)) * T, ay = (gy + dy * 3.5 + (dy ? 0 : 0.5)) * T;
      for (const [k, e] of Object.entries(z.entries)) if (e && Math.hypot(e[0] - ox, e[1] - oz) < 10 * T) z.entries[k] = [ax, ay];
    }
  } catch (e) { console.warn('edge exits', e); }
  return z;
});
// ---- the world goes on past the playable area: ground and a dark forest beyond the border ----
const WAYGATE_COL = { town: 0xffa850, saltreach: 0xffd090, stillhold: 0xb8e0a0, emberfall: 0xff7a30 };
function buildWaygate(color) {
  const g = new THREE.Group(), st = M('gateStone', { tex: 'rock', color: '#6a645c', flat: true });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(geo('wgPil', () => jitterGeo(new THREE.BoxGeometry(0.7, 3.6, 0.7, 1, 3, 1).translate(0, 1.8, 0), 0.08, 5)), st); m.position.x = s * 1.6; m.castShadow = true; g.add(m); }
  const top = new THREE.Mesh(geo('wgTop', () => jitterGeo(new THREE.BoxGeometry(4.2, 0.6, 0.9).translate(0, 3.9, 0), 0.08, 7)), st); top.castShadow = true; g.add(top);
  LOOTFX.make();
  const sw = new THREE.Mesh(geo('wgSwirl', () => new THREE.PlaneGeometry(2.6, 3.4).translate(0, 1.75, 0)), new THREE.MeshBasicMaterial({ map: LOOTFX.glowTex, color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  g.add(sw); const pool = LOOTFX.pool(color, 4.2, 0.6); g.add(pool);
  const sparks = []; for (let i = 0; i < 6; i++) { const s = glowSprite(color, 0.22, g, 0); s.userData.ph = i / 6; sparks.push(s); }
  sw.onBeforeRender = () => { const t = G.time || 0, k = 0.8 + Math.sin(t * 2.2) * 0.2; sw.material.opacity = 0.75 * k; sw.scale.set(1 + Math.sin(t * 1.7) * 0.04, 1, 1);
    for (const s of sparks) { const u = (t * 0.4 + s.userData.ph) % 1, a = s.userData.ph * TAU + t; s.position.set(Math.cos(a) * 1.0, 0.2 + u * 3.2, Math.sin(a) * 0.3); s.material.opacity = Math.sin(u * Math.PI); } };
  return g;
}
buildZone = wrap(buildZone, function (orig, z) {
  orig(z); if (!OUTDOOR.has(z.id)) return;
  try {
    const grp = z.group, floor = grp.children.find(o => o.isMesh && o.material && /^floor_/.test(o.material.name || '')) || grp.children[0];
    const S = z.W * T, P = 64, size = S + 2 * P, gq = new THREE.PlaneGeometry(size, size, 1, 1).rotateX(-Math.PI / 2).translate(S / 2, -0.04, S / 2);
    const pos = gq.attributes.position, uv = gq.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 4, -pos.getZ(i) / 4);
    const skirt = new THREE.Mesh(gq, floor.material); skirt.receiveShadow = true; grp.add(skirt);
    // a dark wood (or stones in the barrens) just past the border
    const r = RNG(G.seed * 17 + z.W), trees = [], rocks = [], B = 30, rocky = z.id === 'barrens' || z.id === 'weald' || z.id === 'steppe';
    for (let x = -B; x < S + B; x += 2.4) for (let y = -B; y < S + B; y += 2.4) {
      if (x > -1 && y > -1 && x < S + 1 && y < S + 1) continue; const X = x + (r() - 0.5) * 2, Y = y + (r() - 0.5) * 2, v = r();
      if (v < (rocky ? 0.3 : 0.55)) trees.push({ x: X, z: Y, rot: r() * TAU, s: 0.9 + r() * 0.7 }); else if (v < 0.75) rocks.push({ x: X, z: Y, rot: r() * TAU, s: 0.8 + r() * 1.1 });
    }
    const inst = (list, g, m) => { const ch = new Map(); for (const d of list) { const k = Math.floor(d.x / 24) + ',' + Math.floor(d.z / 24); (ch.get(k) || ch.set(k, []).get(k)).push(d); }
      for (const L of ch.values()) { const im = new THREE.InstancedMesh(g, m, L.length), o = new THREE.Object3D(); L.forEach((d, i) => { o.position.set(d.x, 0, d.z); o.rotation.set(0, d.rot, 0); o.scale.setScalar(d.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.computeBoundingSphere(); im.receiveShadow = true; grp.add(im); } };
    inst(trees, treeGeo(), M('treeM' + (z.id === 'weald' ? 'w' : z.id === 'steppe' ? 's' : ''), { tex: z.id === 'weald' ? 'rock' : 'wood', color: z.id === 'weald' ? '#8e8c82' : z.id === 'barrens' ? '#c8c0b0' : z.id === 'steppe' ? '#1e1614' : '#4a3a2e', occ: true }));
    inst(rocks, rockGeo(), M('rockM' + (z.id === 'weald' ? 'w' : z.id === 'steppe' ? 's' : ''), { tex: 'rock', color: z.id === 'barrens' ? '#d8d2c4' : z.id === 'weald' ? '#7a8070' : z.id === 'steppe' ? '#3a2e2a' : '#8a847a', occ: true, flat: true }));
    // a visible waygate for every exit that used to sit on the border
    for (const o of z.spec.objects) if (o.k === 'exit' && o.gate) { const g = buildWaygate(WAYGATE_COL[o.to] || 0x7ad8ff); g.position.set(o.x, 0, o.z); g.rotation.y = o.gate[0] ? Math.PI / 2 : 0; grp.add(g); }
  } catch (e) { console.warn('border skirt', e); }
});

// ---- side quests: slay, open caches, hunt champions ----
const SIDEQ = [
  { id: 'ashcull', act: 1, name: 'Cull the Ash', giver: 'Elder Corvin', kinds: ['ashling', 'hexer'], need: 40, what: 'ashlings or hexers', where: 'in the Gloamfens', reward: '600 gold and a rare weapon', give: p => { p.gold += 600; let it = null; for (let i = 0; i < 40; i++) { it = genGear(p.level + 1, 150, 'rare'); if (BASES[it.base] && BASES[it.base].slot === 'weapon') break; } return [it]; } },
  { id: 'mirebeasts', act: 1, name: 'Beasts of the Mire', giver: 'Elder Corvin', kinds: ['mirelurch', 'stalker', 'spinehog', 'bloat'], need: 25, what: 'mire beasts (mirelurches, stalkers, spinehogs, bloats)', where: 'in the Gloamfens', reward: '400 gold and three attribute points', give: p => { p.gold += 400; p.statPts += 3; } },
  { id: 'restless', act: 1, name: 'The Restless Dead', giver: 'Elder Corvin', kinds: ['gravebound', 'wraith'], need: 30, what: 'gravebound or lantern wraiths', where: 'in the Ossuary', reward: 'a legendary item', give: p => [genGear(p.level + 1, 200, 'unique')] },
  { id: 'caches', act: 1, name: 'Warden Caches', giver: 'Elder Corvin', chests: true, need: 8, what: 'chests', where: 'anywhere', reward: '1000 gold and three rejuvenation potions', give: p => { p.gold += 1000; return [newItem('rpot'), newItem('rpot'), newItem('rpot')]; } },
  { id: 'champions', act: 1, name: 'Champions of Ash', giver: 'Elder Corvin', elite: true, need: 8, what: 'champion or unique monsters', where: 'anywhere', reward: 'a legendary item and one skill point', give: p => { p.skillPts += 1; return [genGear(p.level + 1, 250, 'unique')]; } },
  { id: 'shellclaw', act: 2, name: 'Shell and Claw', giver: 'Harbour-Reeve Odo', kinds: ['scuttler'], need: 40, what: 'salt scuttlers', where: 'in the Salt Barrens', reward: '1500 gold and a rare ring', give: p => { p.gold += 1500; const it = newItem('ring', { ilvl: p.level + 1 }); makeRare(it); return [it]; } },
  { id: 'saltbones', act: 2, name: 'Salt in the Bones', giver: 'Harbour-Reeve Odo', kinds: ['saltwight'], need: 30, what: 'salt wights', where: 'in the Salt Barrens', reward: 'a set item', give: p => [genGear(p.level + 1, 250, 'set')] },
  { id: 'glassdust', act: 2, name: 'Glass Dust', giver: 'Harbour-Reeve Odo', kinds: ['glassling'], need: 35, what: 'glasslings', where: 'in the Vaults of the Glass Choir', reward: 'a legendary item and three attribute points', give: p => { p.statPts += 3; return [genGear(p.level + 1, 250, 'unique')]; } },
  { id: 'husks', act: 3, name: 'Hollow Husks', giver: 'Abbot Ravel', kinds: ['stonehusk'], need: 35, what: 'stonehusks', where: 'in the Petrified Weald', reward: '2500 gold and a legendary item', give: p => { p.gold += 2500; return [genGear(p.level + 1, 250, 'unique')]; } },
  { id: 'seers', act: 3, name: 'Silence the Seers', giver: 'Abbot Ravel', kinds: ['lichenseer'], need: 15, what: 'lichen-seers', where: 'in the Petrified Weald', reward: 'a set item and one skill point', give: p => { p.skillPts += 1; return [genGear(p.level + 1, 250, 'set')]; } },
  { id: 'stonegaze', act: 3, name: 'Stone Gaze', giver: 'Abbot Ravel', kinds: ['basilisk'], need: 12, what: 'grey basilisks', where: 'in the Petrified Weald', reward: 'a Grand Charm and 1500 gold', give: p => { p.gold += 1500; return [makeCharm(3, p.level)]; } },
];
const qCount = (p, id) => (p.quests[id + '#'] || 0);
for (const Q of SIDEQ) {
  const q = { id: Q.id, act: Q.act, name: Q.name, giver: Q.giver, desc: ['', `Done. Return to ${Q.giver}.`, `${Q.name}: finished.`], reward: Q.reward, side: true };
  Object.defineProperty(q.desc, 0, { get() { const p = G.player, n = p ? Math.min(Q.need, qCount(p, Q.id)) : 0; return `${Q.chests ? 'Open' : 'Slay'} ${Q.need} ${Q.what} ${Q.where}. (${n} of ${Q.need})`; } });
  QUESTS.push(q);
}
function sideTick(test) {
  const p = G.player; if (!p) return;
  for (const Q of SIDEQ) { if (p.quests[Q.id] !== 1 || !test(Q)) continue; const n = (p.quests[Q.id + '#'] || 0) + 1; p.quests[Q.id + '#'] = n;
    if (n >= Q.need) { p.quests[Q.id] = 2; toast(`Quest complete: ${Q.name}. Return to ${Q.giver}.`, '#c9a463'); AudioSys.play('quest'); }
    else if (n % 10 === 0 || Q.need - n <= 3) toast(`${Q.name}: ${n} of ${Q.need}`, '#bfae92'); }
}
killMonster = wrap(killMonster, function (orig, m, src) { const was = m && m.dead; const r = orig(m, src); if (m && !was && m.type !== 'ally' && !m.thrall) sideTick(Q => (Q.kinds && Q.kinds.includes(m.kind)) || (Q.elite && (m.champ || m.unique))); return r; });
useObject = wrap(useObject, function (orig, o) { const fresh = o && o.k === 'chest' && !o.used; const r = orig(o); if (fresh && o.used) sideTick(Q => Q.chests); return r; });
questReward = wrap(questReward, function (orig, id) {
  const r = orig(id); const Q = SIDEQ.find(x => x.id === id); if (!Q) return r; const p = G.player;
  const items = Q.give(p) || []; for (const it of items) if (it && !p.inv.autoAdd(it)) spawnLoot(it, p.x, p.z);
  UI.dirty = true; return r;
});
