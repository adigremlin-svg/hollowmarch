// ===================== v98: smoother online play =====================
// 1. Direct links: heroes on the same map send their moves straight to each other (15 times a second) instead of
//    through the server, so a friend next to you moves without the round trip to the server.
// 2. Other heroes are predicted a little ahead along their last movement, so they glide instead of stepping.
// 3. Shared maps fill with the same monsters for everyone (seeded by map, difficulty and Torment), and when the
//    server takes over a map you are already on, it adopts your monsters (where they stand, their life, who is
//    dead) instead of starting the map again.
const DIR = { conns: new Map(), st: new Map(), want: new Set(), tried: {}, sendT: 0, applying: false, HZ: 15, FRESH: 700 };
const dirKey = (n, c) => (n || '') + '|' + (c || '');
function dirAccept(c) {
  const id = c.peer; const old = DIR.conns.get(id); if (old && old !== c) try { old.close(); } catch (e) { }
  DIR.conns.set(id, c);
  c.on('data', d => { try { dirIn(id, d); } catch (e) { } });
  c.on('close', () => { if (DIR.conns.get(id) === c) DIR.conns.delete(id); });
  c.on('error', () => { if (DIR.conns.get(id) === c) DIR.conns.delete(id); });
}
function dirIn(id, d) {
  if (!d || d.t !== 'ds' || !G.zone || d.zn !== G.zone.id) return;
  DIR.st.set(dirKey(d.n, d.c), { h: d, at: performance.now() });
  DIR.applying = true;
  try { for (const g of [...NET.ghosts.values(), ...ONL.ghosts.values(), ...[...NET.peers.values()].map(P => P.g)]) if (g && dirKey(g.name, g.cls) === dirKey(d.n, d.c)) netGhostState(g, d); }
  finally { DIR.applying = false; }
}
function dirTick(dt) {
  if (!ONL.on || !ONL.tx || !G.zone || !G.player || inTitle || (typeof SRV !== 'undefined' && SRV.on)) { if (DIR.conns.size) dirCloseAll(); return; }
  const now = performance.now();
  for (const [id, c] of DIR.conns) if (!DIR.want.has(id)) { try { c.close(); } catch (e) { } DIR.conns.delete(id); }
  for (const id of DIR.want) { if (DIR.conns.has(id) || !(ONL.myId < id) || now - (DIR.tried[id] || 0) < 6000) continue; DIR.tried[id] = now;
    const c = ONL.tx.dial && ONL.tx.dial(id); if (c) dirAccept(c); }
  DIR.sendT -= dt; if (DIR.sendT > 0 || !DIR.conns.size) return; DIR.sendT = 1 / DIR.HZ;
  const p = G.player, msg = { t: 'ds', zn: G.zone.id, n: p.name, c: p.cls, lv: p.level, x: r1(p.x), z: r1(p.z), r: Math.round(p.rot * 100) / 100, ...netAnimOut(p.anim), lf: Math.round(p.life), lm: Math.round(p.S.maxLife), d: p.dead ? 1 : 0 };
  for (const c of DIR.conns.values()) if (c.open) try { c.send(msg); } catch (e) { }
}
function dirCloseAll() { for (const c of DIR.conns.values()) try { c.close(); } catch (e) { } DIR.conns.clear(); DIR.want.clear(); }
// heroes the world relay puts on my map (same difficulty) are the ones to link with
worldApplyPos = wrap(worldApplyPos, function (orig, list) { try { DIR.want = new Set((list || []).filter(h => h && h.i && h.i !== ONL.myId).map(h => h.i)); } catch (e) { } return orig(list); });
onlineStop = wrap(onlineStop, function (orig, ...a) { dirCloseAll(); return orig(...a); });
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { dirTick(dt); } catch (e) { } return r; });

// ---- ghosts: direct moves win over relayed ones, and every ghost is predicted along its movement ----
const DPOS = ['x', 'z', 'r', 'a', 'k', 'sy', 'sp', 'd'];
netGhostState = wrap(netGhostState, function (orig, g, h) {
  if (!DIR.applying && g && h) { const s = DIR.st.get(dirKey(g.name, g.cls)); if (s && performance.now() - s.at < DIR.FRESH) { h = Object.assign({}, h); for (const k of DPOS) if (s.h[k] !== undefined) h[k] = s.h[k]; } }
  const ox = g.tx, oz = g.tz, r = orig(g, h), now = performance.now();
  if (g.tx !== ox || g.tz !== oz) { const dtA = g._lt ? (now - g._lt) / 1000 : 0;
    if (dtA > 0.02 && dtA < 0.7 && ox !== undefined) { let vx = (g.tx - ox) / dtA, vz = (g.tz - oz) / dtA; const sp = Math.hypot(vx, vz); if (sp > 14) { vx *= 14 / sp; vz *= 14 / sp; } g.vx = vx; g.vz = vz; } else { g.vx = 0; g.vz = 0; }
    g._lt = now; }
  else if (g._lt && now - g._lt > 250) { g.vx = 0; g.vz = 0; }
  if (g.as === 'idle' || g.d) { g.vx = 0; g.vz = 0; }
  return r;
});
netGhostTick = wrap(netGhostTick, function (orig, g, dt) {
  if (!g || !g.vx && !g.vz || !g._lt) return orig(g, dt);
  const age = Math.min(0.3, (performance.now() - g._lt) / 1000 + 0.08), tx = g.tx, tz = g.tz;
  g.tx = tx + g.vx * age; g.tz = tz + g.vz * age;
  try { return orig(g, dt); } finally { g.tx = tx; g.tz = tz; }
});

// ---- the same monsters on a shared map for everyone ----
function smoothHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function sharedRandom(id, salt, fn) {
  if (!id || !shareZ(id) || isTownZ(id) || id === 'rift' || !G.player || !(ONL.on || ONL.want || (typeof SRV !== 'undefined' && SRV.on))) return fn();
  const p = G.player, R = RNG((smoothHash(id + '#' + (p.difficulty || 0) + '.' + (p.torment || 0) + salt) ^ TOWN_SEED) >>> 0), mr = Math.random; Math.random = R;
  try { return fn(); } finally { Math.random = mr; }
}
generateZone = wrap(generateZone, function (orig, id) { return sharedRandom(id, '#g', () => orig(id)); });
populateZone = wrap(populateZone, function (orig, z) { return sharedRandom(z && z.id, '#p', () => orig(z)); });
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, ...a) { const m = orig(z, kind, x, y, ...a); if (m && m.sx === undefined) { m.sx = x; m.sz = y; } return m; });

// ---- the server adopts the monsters you already have when it takes your map ----
const adoptKey = (kind, x, z) => kind + '|' + Math.round(x * 2) + '|' + Math.round(z * 2);
netGuestMsg = wrap(netGuestMsg, function (orig, d) {
  if (!(d && (d.t === 'welcome' || (d.t === 'zone' && d.zk !== NET.zk)) && NET.auto && G.zone && d.id === G.zone.id)) return orig(d);
  let list = []; try { list = G.zone.monsters.filter(m => !m.puppet && !m.thrall && m.sx !== undefined).map(m => [m.kind, r1(m.sx), r1(m.sz), r1(m.x), r1(m.z), m.dead ? -1 : Math.round(m.life / Math.max(1, m.maxLife) * 1000) / 1000]); } catch (e) { list = []; }
  const r = orig(d);
  if (list.length && NET.tx) try { NET.tx.send('host', { t: 'adopt', zk: NET.zk, m: list }); } catch (e) { }
  return r;
});
netHostMsg = wrap(netHostMsg, function (orig, id, d) {
  if (d && d.t === 'adopt') { try { if (typeof SRV !== 'undefined' && SRV.on && SRV.fresh && d.zk === NET.zk && Array.isArray(d.m)) srvAdopt(d.m); } catch (e) { console.warn('adopt', e); } return; }
  if (d && d.t === 'hello' && typeof SRV !== 'undefined' && SRV.on && SRV.fresh && !SRV.freshT) SRV.freshT = setTimeout(() => { SRV.fresh = false; }, 15000);
  return orig(id, d);
});
function srvAdopt(list) {
  SRV.fresh = false; const z = G.zone, by = new Map();
  for (const m of z.monsters) { if (m.dead || m.puppet || m.sx === undefined) continue; const k = adoptKey(m.kind, m.sx, m.sz); if (!by.has(k)) by.set(k, []); by.get(k).push(m); }
  const gone = new Set(); let moved = 0;
  for (const [kind, sx, sz, x, zz, life] of list) { const L = by.get(adoptKey(kind, sx, sz)); const m = L && L.shift(); if (!m) continue;
    if (life < 0) { gone.add(m); continue; }
    if (isFinite(x) && isFinite(zz)) { m.x = x; m.z = zz; if (m.mesh) m.mesh.position.set(x, 0, zz); }
    if (life > 0 && life <= 1) m.life = Math.max(1, Math.min(m.life, Math.round(m.maxLife * life))); moved++; }
  if (gone.size) { for (const m of gone) { if (m.mesh) z.group.remove(m.mesh); } z.monsters = z.monsters.filter(m => !gone.has(m)); }
  for (const P of NET.peers.values()) { if (P.known.size) NET.tx.send(P.id, { t: 'snap', zk: NET.zk, m: [], g: [...P.known] }); P.known.clear(); }
  console.info('[srv] adopted the map:', moved, 'monsters kept,', gone.size, 'already dead');
}
window.__DIR = DIR;
