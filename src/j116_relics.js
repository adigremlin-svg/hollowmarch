// ===================== v141: everything one touches, rebuilt in Blender =====================
// Adrian (2027-01-01): "remake in Blender everything that is a visual object". 108 models made for Hollowmarch replace the last
// KayKit, Kenney and Meshy scenery: dungeon walls in five styles, furniture, chests, shrines, gates, stairs, the crucible,
// loot on the ground and what flies through the air. Sources: assets_embed/gothic/blender/relic_models.py (+ town_kit, town_tex).
// They use the surfaces and the shader of the town houses (j113): one material per place, occlusion baked per corner.
const RL = Object.create(TH); Object.assign(RL, { on: TH.on && !!GOTHIC_DATA.relics, geo: {}, man: {}, mats: {}, raw: null, base: 0, ok: false, done: false, zid: 'wild' });
RL.TINT = {
  crypt: { masonry: [0.66, 0.62, 0.6], ashlar: [0.74, 0.7, 0.66], plaster: [0.7, 0.66, 0.6], planks: [0.66, 0.5, 0.38], iron: [0.55, 0.52, 0.5], cloth: [0.42, 0.09, 0.07], gilt: [0.95, 0.78, 0.48], bone: [0.92, 0.84, 0.68], glow: 1.5, fill: 0.16 },
  glass: { masonry: [0.5, 0.56, 0.64], ashlar: [0.6, 0.68, 0.76], plaster: [0.55, 0.7, 0.78], planks: [0.52, 0.44, 0.38], iron: [0.5, 0.56, 0.6], cloth: [0.1, 0.22, 0.4], gilt: [0.9, 0.8, 0.55], bone: [0.85, 0.86, 0.84], glow: 1.5, warm: [0.28, 0.72, 1], fill: 0.18 },
  moss: { masonry: [0.58, 0.64, 0.5], ashlar: [0.66, 0.72, 0.58], plaster: [0.5, 0.66, 0.34], planks: [0.56, 0.48, 0.34], iron: [0.46, 0.5, 0.42], cloth: [0.16, 0.3, 0.1], thatch: [0.34, 0.5, 0.2], shingle: [0.3, 0.46, 0.2], gilt: [0.8, 0.74, 0.42], bone: [0.84, 0.82, 0.64], glow: 1.3, warm: [0.75, 1, 0.45], fill: 0.17 },
  forge: { masonry: [0.5, 0.41, 0.38], ashlar: [0.54, 0.44, 0.4], plaster: [0.6, 0.46, 0.38], planks: [0.5, 0.36, 0.28], iron: [0.5, 0.42, 0.39], cloth: [0.4, 0.12, 0.06], gilt: [0.95, 0.68, 0.4], bone: [0.8, 0.68, 0.54], glow: 2, warm: [1, 0.5, 0.2], fill: 0.17 },
  rime: { masonry: [0.5, 0.58, 0.7], ashlar: [0.58, 0.68, 0.82], plaster: [0.42, 0.76, 1.05], planks: [0.5, 0.45, 0.42], iron: [0.48, 0.55, 0.64], cloth: [0.14, 0.24, 0.5], snow: [0.5, 0.58, 0.7], gilt: [0.78, 0.8, 0.78], bone: [0.82, 0.88, 0.94], glow: 1.6, warm: [0.4, 0.8, 1], fill: 0.17, hot: [0, 0, 0] },
  obj: { masonry: [0.74, 0.72, 0.7], ashlar: [0.84, 0.8, 0.76], planks: [0.84, 0.6, 0.42], iron: [0.82, 0.8, 0.8], cloth: [0.52, 0.1, 0.07], thatch: [0.8, 0.7, 0.5], gilt: [1.25, 0.98, 0.56], bone: [1, 0.92, 0.76], glow: 1.8, warm: [1, 0.6, 0.28], fill: 0.24 },
  out: { masonry: [0.44, 0.44, 0.45], ashlar: [0.42, 0.41, 0.42], planks: [0.52, 0.39, 0.29], iron: [0.34, 0.33, 0.34], cloth: [0.3, 0.17, 0.11], thatch: [0.5, 0.44, 0.32], gilt: [0.78, 0.58, 0.32], bone: [0.68, 0.61, 0.5], glow: 1.8, warm: [1, 0.6, 0.28], fill: 0.16 },
  icy: { masonry: [0.46, 0.5, 0.57], ashlar: [0.46, 0.5, 0.58], planks: [0.5, 0.41, 0.35], iron: [0.36, 0.38, 0.43], cloth: [0.16, 0.22, 0.38], thatch: [0.5, 0.46, 0.4], gilt: [0.74, 0.62, 0.42], bone: [0.68, 0.7, 0.72], glow: 1.8, warm: [1, 0.6, 0.28], fill: 0.16, snowy: 1 },
  loot: { masonry: [1, 1, 1], ashlar: [0.9, 0.86, 0.82], planks: [1.05, 0.72, 0.48], iron: [1.2, 1.22, 1.28], cloth: [0.72, 0.14, 0.1], gilt: [1.5, 1.16, 0.6], bone: [1.2, 1.1, 0.9], glow: 2.2, warm: [1, 0.55, 0.25], fill: 0.45 },
};
RL.theme = id => /^(glass|throne$|chapel$)/.test(id) ? 'glass' : /^(cloister|apex$|sanctum$)/.test(id) ? 'moss' : /^(forge|pyre$)/.test(id) ? 'forge' : /^(rimedeep|spire$|riftheart$)/.test(id) ? 'rime' : 'crypt';
RL.inside = id => /^(oss|vault|rift$|throne|chapel|glass|cloister|apex|sanctum|forge|pyre|rimedeep|spire|riftheart)/.test(id);
RL.stone = id => RL.inside(id) ? RL.theme(id) : /^(rimefold|lastlight)$/.test(id) ? 'icy' : 'out'; // stone, as the place has it
RL.prop = id => RL.inside(id) ? 'obj' : RL.stone(id); // wood and iron: a little lighter in the dark of a dungeon
RL.load = async function () { try { if (!this.on) return; const [u8] = await Promise.all([this.inflate(GOTHIC_DATA.relics), TH.load()]); this.read(u8); if (!TH.tex) throw new Error('no surfaces'); this.ok = true; } catch (e) { console.warn('relics', e); this.ok = false; } finally { this.done = true; } };
RL.hot = function (col, base = 'loot', k = 0.7) { // the same surfaces with the plaster and the cut stone glowing in one colour: gems, flasks, runes, ice
  const key = base + col; if (!this.TINT[key]) { const c = new THREE.Color(col); this.TINT[key] = { ...this.TINT[base], plaster: [c.r + 0.06, c.g + 0.06, c.b + 0.06], ashlar: [c.r * 0.6 + 0.12, c.g * 0.6 + 0.12, c.b * 0.6 + 0.12], hot: [c.r * k, c.g * k, c.b * k], warm: [c.r + 0.1, c.g + 0.1, c.b + 0.1] }; } return key;
};
RL.mesh = function (m, th, x = 0, y = 0, z = 0, ry = 0) { const o = new THREE.Mesh(this.get(m), this.mat(th)); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; o.userData.noMerge = true; o.name = m; return o; };
// takes the solid parts out of an older model and keeps its light: sprites, and the meshes it still animates
RL.strip = (g, keep = []) => { for (const c of [...g.children]) if (!c.isSprite && !keep.includes(c)) g.remove(c); };
boot = wrap(boot, async function (orig, data) { const t0 = performance.now(); while (!RL.done && performance.now() - t0 < 9000) await new Promise(r => setTimeout(r, 50)); return orig(data); });

// ---- 1. dungeon walls: which pieces a place uses, and how often among the two-tile ones ----
RL.WALL = {
  crypt: { wc_wall: 52, wc_arch: 15, wc_niche: 13, wc_skulls: 6, wc_crack: 14 }, glass: { wg_wall: 44, wg_win: 22, wg_pipes: 10, wg_niche: 12, wg_crack: 12 }, moss: { wm_wall: 42, wm_roots: 20, wm_niche: 15, wm_door: 9, wm_crack: 14 },
  forge: { wf_wall: 46, wf_furnace: 14, wf_chains: 12, wf_pipes: 16, wf_crack: 12 }, rime: { wr_wall: 46, wr_runes: 14, wr_ice: 16, wr_niche: 12, wr_crack: 12 },
};
DWALLS.load = () => null;
DWALLS.plan = wrap(DWALLS.plan, function (orig, z) { const t = RL.theme(z.id), F = this.FULL; this.FULL = RL.WALL[t]; try { const L = orig.call(this, z); for (const d of L) { if (d.half) d.k = { crypt: 'wc', glass: 'wg', moss: 'wm', forge: 'wf', rime: 'wr' }[t] + '_half'; d.x += Math.sin(d.rot) * 0.5; d.z += Math.cos(d.rot) * 0.5; } return L; } finally { this.FULL = F; } });
RL.batch = function (L, mat, name, CH, shadow) { // one instanced draw per model and piece of the map
  const by = new Map(), o = new THREE.Object3D(), grp = new THREE.Group(); grp.name = name; for (const d of L) { const k = d.k + '|' + Math.floor(d.x / CH) + ',' + Math.floor(d.z / CH); (by.get(k) || by.set(k, []).get(k)).push(d); }
  for (const [key, A] of by) { const k = key.split('|')[0], g = this.get(k); if (!g) continue; const im = new THREE.InstancedMesh(g, mat, A.length); A.forEach((d, i) => { o.position.set(d.x, d.y || 0, d.z); o.rotation.set(0, d.rot || 0, 0); o.scale.setScalar(d.s || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.computeBoundingSphere(); im.castShadow = shadow(k); im.receiveShadow = true; im.matrixAutoUpdate = false; im.userData.noMerge = true; im.name = k; grp.add(im); }
  return grp;
};
// the walls' shadow comes from plain slabs, so the carved stones are drawn once and not twice
RL.shade = function (grp, L) { const g = this.slab || (this.slab = new THREE.BoxGeometry(4, 3.4, 0.6).translate(0, 1.7, -0.3)), m = this.ghost || (this.ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })), im = new THREE.InstancedMesh(g, m, L.length), o = new THREE.Object3D();
  L.forEach((d, i) => { o.position.set(d.x, 0, d.z); o.rotation.set(0, d.rot || 0, 0); o.scale.set(d.half ? 0.5 : 1, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.computeBoundingSphere(); im.castShadow = true; im.matrixAutoUpdate = false; im.userData.noMerge = true; im.name = 'wallshade'; grp.add(im); };
DWALLS.attach = function (z) {
  if (!z.group || z._dwOn || !z._dwMesh || !RL.ok) return; const b = z._dpBlk || []; for (const i of b) z.grid[i] = 1; let list; try { list = this.plan(z); } finally { for (const i of b) z.grid[i] = 0; } if (!list.length) return; z._dwOn = true;
  const old = z._dwMesh, og = old.geometry, top = og.groups.find(q => q.materialIndex === 1); if (top) { og.clearGroups(); og.addGroup(top.start, top.count, 1); old.position.y = 0.02; } // only the dark caps of the old blocks stay
  z.group.add(RL.batch(list, RL.mat(RL.theme(z.id)), 'dwalls', 26, () => false)); RL.shade(z.group, list);
};

// ---- 2. furniture: the planner of j54 chooses the spots, the place chooses the things ----
RL.STAND = {
  crypt: ['d_coffin', 'd_coffin', 'd_urns', 'd_crates', 'd_barrels', 'd_books', 'd_table', 'd_trunk', 'd_cage', 'd_rack'], glass: ['d_books', 'd_books', 'd_lectern', 'd_alch', 'd_alch', 'd_table', 'd_urns', 'd_trunk'], moss: ['d_fungus', 'd_fungus', 'd_urns', 'd_lectern', 'd_books', 'd_barrel', 'd_crates', 'd_coffin'],
  forge: ['d_anvil', 'd_ingots', 'd_tools', 'd_rack', 'd_rack', 'd_keg', 'd_cage', 'd_crates'], rime: ['d_ice', 'd_ice', 'd_ice', 'd_trunk', 'd_barrels', 'd_crates', 'd_coffin', 'd_rack'],
};
DPROPS.load = () => null;
DPROPS.attach = function (z) {
  if (!z.group || !z._dp || z._dpOn || !RL.ok) return; z._dpOn = true; const t = RL.theme(z.id), S = RL.STAND[t], L = [], grp = new THREE.Group(), hash = d => Math.abs(Math.floor(d.x * 7.3) * 31 + Math.floor(d.z * 5.1) * 17);
  for (const d of z._dp) { const K = this.KIND[d.k], h = hash(d), c = Math.cos(d.rot), s = Math.sin(d.rot); if (!K) continue;
    if (K[1] === 'hang') { const k = d.k.startsWith('banner') ? 'd_banner' : d.k.startsWith('shelf') ? 'd_shelf' : 'd_arms', back = d.k.startsWith('banner') ? 0.38 : d.k.startsWith('sword') ? -0.08 : 0, q = back * K[0] - 0.03; L.push({ k, x: d.x + s * (q + 0.05), z: d.z + c * (q + 0.05), y: k === 'd_banner' ? 0 : k === 'd_shelf' ? 1.35 : 1.7, rot: d.rot, s: 1 });
      if (k === 'd_shelf') for (const ox of [-0.28, 0.28]) flameSprite(grp, d.x + c * ox + s * (q + 0.27), 1.78, d.z - s * ox + c * (q + 0.27), 0.22); continue; }
    if (K[1] === 'floor') { if (d.flame) { L.push({ k: 'd_candles', x: d.x, z: d.z, rot: d.rot, s: 1 }); flameSprite(grp, d.x, 0.56, d.z, 0.26); flameSprite(grp, d.x + c * 0.17, 0.4, d.z - s * 0.17, 0.18); } else L.push({ k: h % 3 ? 'd_rocks' : 'd_bones', x: d.x, z: d.z, rot: d.rot, s: h % 3 ? 0.9 : 0.7 }); continue; }
    L.push({ k: S[h % S.length], x: d.x, z: d.z, rot: Math.abs(d.rot % (Math.PI / 2)) < 0.01 ? d.rot : Math.round(d.rot / (Math.PI / 2)) * Math.PI / 2 + (h % 7 - 3) * 0.05, s: 0.95 }); }
  grp.add(RL.batch(L, RL.mat(t), 'dprops', 40, k => !/rocks|bones|candles|shelf/.test(k))); z.group.add(grp); collectFlames(grp, z);
};

// ---- 3. things one uses ----
RL.lidded = (b, l, h, d, th = RL.prop(RL.zid)) => { const g = new THREE.Group(), lid = new THREE.Group(); g.add(RL.mesh(b, th)); lid.position.set(0, h, -d / 2); lid.name = 'lid'; lid.add(RL.mesh(l, th)); g.add(lid); g.userData.lid = lid; return g; };
RL.PROP = {
  chest(g, o) { RL.strip(g); const c = RL.lidded('q_chest_b', 'q_chest_l', 0.46, 0.68); g.add(c); g.userData.lid = c.userData.lid; if (o.locked) g.add(RL.mesh('q_lock', RL.prop(RL.zid))); },
  stash(g) { RL.strip(g); const c = RL.lidded('q_stash_b', 'q_stash_l', 0.62, 0.92); g.add(c); g.userData.lid = c.userData.lid; },
  shrine(g, o, t) { const u = g.userData; RL.strip(g, [u.crystal, u.ring, u.beam, ...(u.runes || [])]); g.add(RL.mesh('q_shrine', t)); },
  wayshrine(g, o, t) { const keep = g.children.filter(c => c === g.userData.ring), gem = GEO.wpg, gm = gem && g.children.map(c => c.children && c.children.find(q => q.geometry === gem)).find(Boolean); RL.strip(g, keep); g.add(RL.mesh('q_way', t)); if (g.userData.ring) g.userData.ring.position.y = 0.27;
    if (gm) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, c = new THREE.Mesh(gem, gm.material); c.position.set(Math.cos(a) * 1.52, 1.95, Math.sin(a) * 1.52); g.add(c); } },
  stairsdown(g, o, t) { RL.strip(g); g.add(RL.mesh('q_down', t)); for (const x of [-1.32, 1.32]) flameSprite(g, x, 0.92, 1.1, 0.3); },
  stairsup(g, o, t) { RL.strip(g); g.add(RL.mesh('q_up', t)); },
  arch(g, o, t) { RL.strip(g); g.add(RL.mesh('q_arch', t)); }, gate(g, o, t) { RL.strip(g); g.add(RL.mesh('q_gate', t)); }, torch(g) { RL.strip(g); g.add(RL.mesh('q_torch', RL.prop(RL.zid))); },
  forge(g, o, t) { RL.strip(g); g.add(RL.mesh('q_forge', t)); }, campfire(g) { RL.strip(g); g.add(RL.mesh('q_fire', RL.prop(RL.zid))); }, tent(g) { RL.strip(g); g.add(RL.mesh('q_tent', RL.prop(RL.zid))); },
};
for (const k of ['barrel', 'crate', 'cart', 'anvil']) RL.PROP[k] = g => { RL.strip(g); g.add(RL.mesh('q_' + k, RL.prop(RL.zid))); };
buildProp = wrap(buildProp, function (orig, kind, opt = {}) { const g = orig(kind, opt); if (RL.ok && g && RL.PROP[kind]) try { RL.PROP[kind](g, opt, RL.stone(RL.zid)); g.userData.relic = kind; } catch (e) { console.warn('relic', kind, e); } return g; });
buildZone = wrap(buildZone, function (orig, z) { RL.zid = z.id; return orig(z); });
extraObject = wrap(extraObject, function (orig, o, s) { const g = orig(o, s); if (RL.ok && s.k === 'ev_altar') { const u = g.userData; RL.strip(g, [u.ring, u.glow]); g.add(RL.mesh('q_altar', RL.stone(RL.zid))); if (u.ring) u.ring.scale.setScalar(1.12); if (u.glow) u.glow.position.y = 1.7; } return g; });
makeObject = wrap(makeObject, function (orig, z, s) { RL.zid = z.id; const o = orig(z, s), m = o && o.mesh; if (!RL.ok || !m) return o;
  try {
    if (s.k === 'crucible') { const liq = m.children.find(c => c.geometry === GEO.crucliq); RL.strip(m, [liq]); m.add(RL.mesh('q_crucible', RL.prop(RL.zid))); if (liq) { liq.position.y = 0.95; liq.scale.set(0.96, 1, 0.96); } }
    else if (s.k === 'portal') m.add(RL.mesh('q_ring', RL.stone(z.id)));
  } catch (e) { console.warn('relic object', e); } return o; });
// the Ember Coffer, the pillars round the great pylons and the coffer's torches (j94 asks for them by these names)
AS2.load = () => AS2.loading || (AS2.loading = (async () => { while (!RL.done) await new Promise(r => setTimeout(r, 100)); if (!RL.ok) return; const box = (g, w, h) => { const q = new THREE.Group(); q.add(g); q.userData.w = w; q.userData.h = h; return q; };
  AS2.tpl = { chest_gold: box(RL.lidded('q_gold_b', 'q_gold_l', 0.52, 0.74), 1.2, 1.1), pillar_decorated: box(RL.mesh('q_pillar', 'obj'), 0.68, 2.31), torch_lit: box(RL.mesh('q_stand', 'obj'), 0.5, 1.46) }; })());


// ---- 4. loot on the ground ----
RL.KINDS = { sword: 'sword', axe: 'axe', mace: 'mace', polearm: 'spear', bow: 'bow', staff: 'staff', wand: 'wand' };
RL.SLOTS = { head: 'helm', torso: 'armor', gloves: 'gloves', boots: 'boots', belt: 'belt', ring: 'ring', amulet: 'amulet', shield: 'shield', scroll: 'scroll', key: 'key' };
RL.lootOf = function (it) { const B = BASES[it.base]; if (!B) return null; if (typeof FOLK !== 'undefined' && FOLK.lootKey && FOLK.mesh(FOLK.lootKey)) return null; /* weapons and shields lie there as they look in the hand (j114) */ const g = new THREE.Group(), add = (m, th, s) => { const o = this.mesh('l_' + m, th); o.scale.setScalar(s); g.add(o); };
  if (B.slot === 'potion') { const th = this.hot(B.liquid || '#c02020', 'loot', 0.55); add('flask', th, 1.15); add('neck', th, 1.15); } else if (B.slot === 'rune') add('rune', this.hot('#ff8a20', 'loot', 0.35), 1.4); else if (B.slot === 'shard') add('gem', this.hot((SHARDS[it.shard] || {}).color || '#ffffff', 'loot', 0.6), 1.5);
  else { const k = B.slot === 'weapon' ? this.KINDS[B.vis] : this.SLOTS[B.slot]; if (!k) return null; add(k, 'loot', /ring|amulet|key|scroll/.test(k) ? 1.45 : 1.25); } return g; };
LOOTFX.dress = wrap(LOOTFX.dress, function (orig, g, it) { if (RL.ok) try { const m = RL.lootOf(it); if (m) { RL.strip(g); g.add(m); } } catch (e) { console.warn('relic loot', e); } return orig.call(this, g, it); });
lootMesh = wrap(lootMesh, function (orig, it, gold) { const g = orig(it, gold); if (gold && RL.ok) { RL.strip(g); const o = RL.mesh('l_coins', 'loot'); o.scale.setScalar(gold > 400 ? 1.5 : gold > 80 ? 1.25 : 1); g.add(o); } return g; });

// ---- 5. what flies ----
RL.FLY = { arrow: ['j_arrow', 'loot', 1], bonelance: ['j_lance', 'loot', 1], spine: ['j_spine', 'loot', 1], iceshard: ['j_shard', '#7ad0ff', 1], tear: ['j_drop', '#a8e0ff', 0.9], water: ['j_drop', '#3ab4ea', 1.15], fireball: ['j_ember', '#ff5a10', 1.25], firebolt: ['j_ember', '#ff6a18', 0.9], ash: ['j_ember', '#ff6a18', 1], blight: ['j_ember', '#50d818', 1] };
spawnProjectile = wrap(spawnProjectile, function (orig, o, ...a) { const P = orig(o, ...a), F = P && RL.FLY[P.kind]; if (F && RL.ok && P.mesh) try { const sz = P.mesh.children.find(c => c.isMesh); RL.strip(P.mesh); const m = RL.mesh(F[0], F[1][0] === '#' ? RL.hot(F[1], 'loot', 1.3) : F[1]); m.castShadow = false; m.scale.setScalar(F[2] * (sz ? sz.scale.x : 1)); P.mesh.add(m); } catch (e) { console.warn('relic flight', e); } return P; });
// ---- 6. the last of the old blocks and cones: fire bowls, graves, broken pillars, harbour things, the road gate, spell stones ----
Object.assign(RL.PROP, {
  grave(g, o, t) { RL.strip(g); g.add(RL.mesh(Math.random() < 0.5 ? 'x_grave' : 'x_grave2', t)); }, brokenpillar(g, o, t) { RL.strip(g); g.add(RL.mesh('x_broken', t)); },
  boat(g, o) { RL.strip(g); const m = RL.mesh('x_boat', RL.prop(RL.zid)); m.scale.setScalar(o.s || 1); g.add(m); },
  pier(g, o) { RL.strip(g); const L = o.len || 10, n = Math.max(1, Math.round(L / 2.2)), l = L / n; for (let i = 0; i < n; i++) { const m = RL.mesh('x_pier', RL.prop(RL.zid), 0, 0.06, -L / 2 + (i + 0.5) * l); m.scale.set((o.w || 4) / 4, 1, l / 2.2); g.add(m); } },
  lbridge(g, o, t) { RL.strip(g); const L = o.len || 10, n = Math.max(1, Math.round(L / 2)), l = L / n; for (let i = 0; i < n; i++) { const m = RL.mesh('x_bridge', t, -L / 2 + (i + 0.5) * l); m.scale.set(l / 2, 1, (o.w || 6) / 6); g.add(m); } },
});
for (const [k, n] of Object.entries({ brazier: 'x_brazier', torchpole: 'x_pole', bones: 'x_bones', saltpile: 'x_salt', netrack: 'x_net', spikes: 'x_spikes' })) RL.PROP[k] = g => { RL.strip(g); g.add(RL.mesh(n, RL.prop(RL.zid))); };
buildWaygate = wrap(buildWaygate, function (orig, c) { const g = orig(c); if (RL.ok) { for (const m of g.children.filter(q => q.isMesh && (q.geometry === GEO.wgPil || q.geometry === GEO.wgTop))) g.remove(m); g.add(RL.mesh('x_gate', RL.stone(RL.zid))); } return g; });
spike = wrap(spike, function (orig, x, z, col, h, life, rad = 0.25) { const r = orig(x, z, col, h, life, rad); if (RL.ok) { const m = G.spikes[G.spikes.length - 1].m; m.geometry = RL.get('x_shard'); m.material = RL.mat(RL.hot('#' + new THREE.Color(col).getHexString(), 'loot', 0.3)); m.scale.x = m.scale.z = rad * 1.5; } return r; });
buildCage = wrap(buildCage, function (orig, m, t) { const r = orig(m, t); if (RL.ok) { const g = G.cages[G.cages.length - 1].g; for (const b of [...g.children]) { if (b.geometry !== GEO.rib) { g.remove(b); continue; } const h = b.scale.y; b.geometry = RL.get('x_rib'); b.material = RL.mat('loot'); b.position.y = 0; b.scale.set(1.5, h, 1.5); b.rotation.set(0, Math.atan2(-b.position.x, -b.position.z), 0); } } return r; });
RL.banner = g => { if (RL.ok && g) { RL.strip(g); g.add(RL.mesh('x_banner', 'loot')); } };
EXTRA_SKILLS.rallybanner = wrap(EXTRA_SKILLS.rallybanner, function (orig, ...a) { const r = orig(...a), f = G.fields.filter(q => q.banner && !q.remote).pop(); RL.banner(f && f.mesh); return r; });
ptyBanner = wrap(ptyBanner, function (orig, ...a) { const f = orig(...a); RL.banner(f && f.mesh); return f; });
// stone bridges over the lava of the forges: two-metre pieces fitted to the length and width of each crossing
buildZone = wrap(buildZone, function (orig, z) { const r = orig(z); try { const old = RL.ok && z.group && z._bridges && z._bridges.length && z.group.children.find(c => c.name === 'a4bridge'); if (old) { const L = [], o = new THREE.Object3D();
  for (const B of z._bridges) { const h = B.dir === 'h', x0 = B.x0 * T, x1 = (B.x1 + 1) * T, z0 = B.y0 * T, z1 = (B.y1 + 1) * T, len = (h ? x1 - x0 : z1 - z0) + 1.2, wd = h ? z1 - z0 : x1 - x0, n = Math.max(1, Math.round(len / 2)), l = len / n;
    for (let i = 0; i < n; i++) { const d = -len / 2 + (i + 0.5) * l; o.position.set((x0 + x1) / 2 + (h ? d : 0), -0.07, (z0 + z1) / 2 + (h ? 0 : d)); o.rotation.set(0, h ? 0 : Math.PI / 2, 0); o.scale.set(l / 2, 1, wd / 6); o.updateMatrix(); L.push(o.matrix.clone()); } }
  const im = new THREE.InstancedMesh(RL.get('x_bridge'), RL.mat(RL.stone(z.id)), L.length); L.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); im.receiveShadow = true; im.matrixAutoUpdate = false; im.name = 'bridges'; z.group.remove(old); z.group.add(im); } } catch (e) { console.warn('bridges', e); } return r; });
// ---- 7. creatures outside the picture are not drawn (they used to be, up to 36 metres away, and twice because of their shadow) ----
RL.cull = { f: new THREE.Frustum(), m: new THREE.Matrix4(), s: new THREE.Sphere(), n: 0, out: 0 };
RL.hide = function () { const C = this.cull, z = G.zone; if (!z || !z.monsters) return; camera.updateMatrixWorld(); C.f.setFromProjectionMatrix(C.m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); C.n = C.out = 0;
  for (const L of [z.monsters, G.summons || []]) for (const m of L) { const g = m.mesh; if (!g || !g.visible) continue; C.n++; C.s.center.set(m.x, 1.5, m.z); C.s.radius = m.boss ? 9 : 3.6; const on = C.f.intersectsSphere(C.s); if (!on) C.out++;
    if (g.userData.seen === on) continue; g.userData.seen = on; g.traverse(o => { if (o.isMesh) o.layers.mask = on ? 1 : 0; }); } };
UI.update = wrap(UI.update, function (orig, ...a) { const r = orig.apply(this, a); try { RL.hide(); } catch (e) { } return r; });
RL.load();
window.__RL = RL;
