// ===================== v50: online, second pass =====================
// 1) Other heroes' minions, mercenaries and pets are shown (visual copies that follow their owner's world).
// 2) Rifts can be shared: opening a rift while online opens a small party; other online heroes get an invite.
// 3) The map keeper's monsters and bosses aim their attacks at whichever hero is nearest, so every hero is hit.

// ---- 1. allies ----
buildModel = wrap(buildModel, function (orig, key) { const r = orig(key); try { if (r && typeof key === 'string') r._mn = key; } catch (e) { } return r; });
const NST_R = ['idle', 'walk', 'attack', 'cast'];
function netAllies() {
  const out = [];
  for (const s of G.summons || []) { if (out.length >= 10) break; if (!s || s.dead || !s.rig || !s.rig._mn) continue; const A = s.anim || {};
    out.push([s.rig._mn, r1(s.x), r1(s.z), Math.round((s.rot || 0) * 100) / 100, NST[A.state] || 0, Math.round(((A.state === 'cast' ? A.cast : A.atk) || 0) * 100) / 100, A.style || '', Math.round(s.rig.root.scale.x * 100) / 100]); }
  if (G.pet && G.pet.mesh) { const P = G.pet.mesh.position; out.push(['_pet', r1(G.pet.x ?? P.x), r1(G.pet.z ?? P.z), 0, 0, 0, '', 1]); }
  return out;
}
netAnimOut = wrap(netAnimOut, function (orig, A) { const r = orig(A); try { if (G.player && A === G.player.anim) { const al = netAllies(); if (al.length) r.al = al; } } catch (e) { } return r; });
function netAllyMake(mn, sc) {
  if (mn === '_pet') { const g = new THREE.Group(); glowSprite(0xffb060, 0.9, g, 0); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), new THREE.MeshStandardMaterial({ color: 0xffd080, emissive: 0xff7a20, emissiveIntensity: 2.4 })); g.add(b); scene.add(g); return { mn, mesh: g, pet: true, anim: newAnim(), x: 0, z: 0, rot: 0 }; }
  const rig = buildModel(mn); if (sc && sc !== 1) rig.root.scale.multiplyScalar(sc / (rig.root.scale.x || 1)); scene.add(rig.root);
  return { mn, rig, mesh: rig.root, anim: newAnim(), x: 0, z: 0, rot: 0 };
}
function netGhostAllies(g, list) {
  g.al = g.al || []; list = Array.isArray(list) ? list.slice(0, 11) : [];
  for (let i = 0; i < list.length; i++) { const e = list[i]; if (!Array.isArray(e) || typeof e[0] !== 'string') continue; let a = g.al[i];
    if (!a || a.mn !== e[0]) { if (a) scene.remove(a.mesh); try { a = netAllyMake(e[0], e[7]); } catch (err) { a = null; } g.al[i] = a; if (!a) continue; a.x = e[1]; a.z = e[2]; }
    a.tx = e[1]; a.tz = e[2]; a.trot = e[3]; a.st = e[4]; a.k = e[5]; a.sy = e[6]; }
  while (g.al.length > list.length) { const a = g.al.pop(); if (a) scene.remove(a.mesh); }
}
function netAllyTick(g, dt) {
  if (!g.al) return; const k = Math.min(1, dt * 10);
  for (const a of g.al) { if (!a) continue;
    if (Math.hypot(a.tx - a.x, a.tz - a.z) > 8) { a.x = a.tx; a.z = a.tz; } else { a.x += (a.tx - a.x) * k; a.z += (a.tz - a.z) * k; }
    if (a.pet) { a.anim.t += dt; a.mesh.position.set(a.x, 1.25 + Math.sin(a.anim.t * 3) * 0.12, a.z); continue; }
    a.rot = angleLerp(a.rot, a.trot || 0, k); const A = a.anim; A.t += dt; const moving = Math.hypot(a.tx - a.x, a.tz - a.z) > 0.05;
    A.state = NST_R[a.st] || (moving ? 'walk' : 'idle'); if (A.state === 'idle' && moving) A.state = 'walk'; if (A.state === 'attack') A.atk = a.k || 0; if (A.state === 'cast') A.cast = a.k || 0; if (a.sy) A.style = a.sy; A.speed = 3;
    a.mesh.position.set(a.x, 0, a.z); a.mesh.rotation.y = a.rot; try { animRig(a.rig, A, dt); } catch (e) { } }
}
netGhostState = wrap(netGhostState, function (orig, g, h) { const r = orig(g, h); try { netGhostAllies(g, h.al); } catch (e) { } return r; });
netGhostTick = wrap(netGhostTick, function (orig, g, dt) { const r = orig(g, dt); try { netAllyTick(g, dt); } catch (e) { } return r; });
netGhostRemove = wrap(netGhostRemove, function (orig, g) { if (g && g.al) { for (const a of g.al) if (a) scene.remove(a.mesh); g.al = []; } return orig(g); });

// ---- 3. every hero is a target ----
function netNearHero(m) {
  const p = G.player; let best = null, bd = p.dead ? 1e9 : Math.hypot(p.x - m.x, p.z - m.z) - 0.5;
  for (const P of NET.peers.values()) { const q = P.proxy; if (!q || q.dead || (P.st && P.st.zk !== NET.zk)) continue; const d = Math.hypot(q.x - m.x, q.z - m.z); if (d < bd) { bd = d; best = q; } }
  return best;
}
// while a monster thinks, the nearest hero stands where the leader's hero is; any blow it lands goes to that hero
function netAsHero(q, fn) { const p = G.player, sx = p.x, sz = p.z, sd = p.dead; p.x = q.x; p.z = q.z; p.dead = false; NET._swap = q; try { return fn(); } finally { p.x = sx; p.z = sz; p.dead = sd; NET._swap = null; } }
updateMonster = wrap(updateMonster, function (orig, m, dt) {
  if (!NET.host() || !NET.peers.size || m.puppet || m.dead || m.ally || m.state === 'idle') return orig(m, dt);
  const q = netNearHero(m); return q ? netAsHero(q, () => orig(m, dt)) : orig(m, dt);
});
eliteTick = wrap(eliteTick, function (orig, m, dt) {
  if (!NET.host() || !NET.peers.size || m.puppet) return orig(m, dt);
  NET._mon = m; try { const q = netNearHero(m); return q ? netAsHero(q, () => orig(m, dt)) : orig(m, dt); } finally { NET._mon = null; }
});
damagePlayer = wrap(damagePlayer, function (orig, pkt, src) {
  const q = NET._swap; if (q) { if (NET.host() && NET.tx) NET.tx.send(q.id, { t: 'hit', zk: NET.zk, n: src && src.nid, p: monOut(src, pkt) }); return 0; }
  return orig(pkt, src);
});

// ---- 2. shared rifts ----
NET.rift = false;
function netHostRift() {
  if (NET.on() || !G.player) return; NET.rift = true; NET.role = 'host'; NET.code = netCode(); NET.myId = 'h'; NET.status = 'Rift open to others.'; NET.zk++; NET.MAXP = 4;
  NET.tx = netTransport(true, NET.code, { ready: () => { NET.status = 'Rift open to others.'; }, join: () => { }, msg: (id, d) => netHostMsg(id, d), leave: id => netDropPeer(id, true),
    error: e => { if (e && e.type === 'unavailable-id') { try { NET.tx.close(); } catch (er) { } NET.role = null; NET.tx = null; NET.rift = false; netHostRift(); return; } console.warn('rift host', e && e.type); if (!NET.peers.size) { netStop(true); NET.rift = false; } } });
  for (const m of G.zone.monsters) if (!m.nid) m.nid = NET.nid++; netHud();
}
function netJoinRift(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 4 || !G.player || G.player.dead) return;
  if (NET.on()) { if (NET.rift) { toast('You are already in a rift.', '#d77'); return; } NET.auto ? netQuit() : netStop(true); }
  NET.rift = true; NET.role = 'guest'; NET.code = code; NET.status = 'Entering the rift…'; NET.mySeed = G.seed; NET.MAXP = 4;
  NET.tx = netTransport(false, code, { ready: id => { NET.myId = id; }, open: () => { if (NET.tx && NET.guest()) NET.tx.send('host', { t: 'hello', ...netMe() }); }, msg: (id, d) => netGuestMsg(d),
    leave: () => { toast('The rift closed behind its opener.', '#d7a'); netStop(true); NET.rift = false; },
    error: e => { toast('That rift is closed now.', '#d77'); netStop(true); NET.rift = false; } });
  toast('Stepping into the rift…', '#d070ff');
}
// the rift layout comes from a seed that the opener shares
generateZone = wrap(generateZone, function (orig, id) {
  if (id === 'rift' && !NET.on() && typeof ONL !== 'undefined' && ONL.on) { NET.rs = Math.floor(Math.random() * 1e9); const R = RNG(NET.rs), mr = Math.random; Math.random = R; try { return orig(id); } finally { Math.random = mr; } }
  return orig(id);
});
startRift = wrap(startRift, function (orig, ...a) {
  const r = orig(...a);
  try { if (typeof ONL !== 'undefined' && ONL.on && !NET.on() && G.zone && G.zone.id === 'rift' && G.rift && !G.rift.uber) netHostRift(); } catch (e) { console.warn('rift share', e); }
  return r;
});
netZoneMsg = wrap(netZoneMsg, function (orig) { const r = orig(); if (G.rift && G.zone && G.zone.id === 'rift') { r.rm = G.rift.mods; r.th = G.rift.theme || null; } return r; });
netGuestZone = wrap(netGuestZone, function (orig, d) {
  if (!NET.auto && d.id === 'rift') { try { const tier = d.tier || 1, mods = Array.isArray(d.rm) ? d.rm.filter(k => RIFT_MODS[k]) : [], th = d.th && RIFT_THEMES[d.th] ? d.th : null;
      G.rift = { tier, mods, kills: 0, need: 999, guardian: false, done: false, t0: G.time, theme: th, map: false, shared: true };
      ZONES.rift.sub = `${th ? RIFT_THEMES[th].name + ' · ' : ''}Tier ${tier} · ${mods.map(k => RIFT_MODS[k].name).join(', ')}`; ZONES.rift.mlvl = [8 + 2 * tier, 9 + 2 * tier]; } catch (e) { console.warn('rift guest', e); } }
  return orig(d);
});
// only the opener's world brings the guardian
spawnGuardian = wrap(spawnGuardian, function (orig, ...a) { if (NET.guest() && G.rift) { G.rift.guardian = true; return; } return orig(...a); });
netGuestMsg = wrap(netGuestMsg, function (orig, d) {
  if (!NET.guest()) return;
  if (d && d.t === 'rk') { if (d.zk === NET.zk && G.rift && G.zone && G.zone.id === 'rift' && !G.rift.done) { G.rift.kills = d.k | 0; G.rift.need = d.n | 0 || G.rift.need; G.rift.guardian = !!d.g; } return; }
  return orig(d);
});
let riftSyncT = 0;
simStep = wrap(simStep, function (orig, dt) { orig(dt);
  if (!NET.host() || !NET.peers.size || !G.zone || G.zone.id !== 'rift' || !G.rift) return; riftSyncT -= dt; if (riftSyncT > 0) return; riftSyncT = 0.5;
  for (const id of NET.peers.keys()) NET.tx.send(id, { t: 'rk', zk: NET.zk, k: G.rift.kills, n: G.rift.need, g: G.rift.guardian ? 1 : 0 });
});
// leaving the rift ends the rift party; nobody drags anybody else around
changeZone = wrap(changeZone, function (orig, id, entry, opt = {}) {
  if (NET.rift && !NET._force && id !== 'rift') {
    if (NET.host()) { netStop(true); NET.rift = false; return orig(id, entry, opt); }
    if (NET.guest()) { NET.rift = false; if (NET._respawn) { netStop(true); return; } netStop(true); if (G.zone && G.zone.id !== id) return orig(id, entry, opt); return; }
  }
  return orig(id, entry, opt);
});
netStop = wrap(netStop, function (orig, ...a) { const r = orig(...a); NET.rift = false; NET.MAXP = 4; return r; });

// the world list shows open rifts, and players in town are asked once
if (typeof ONL !== 'undefined') {
  worldMe = wrap(worldMe, function (orig) { const r = orig(); r.rt = NET.rift && NET.host() && G.zone && G.zone.id === 'rift' && G.rift && !G.rift.done && NET.peers.size < NET.MAXP - 1 ? G.rift.tier : 0; r.pt = r.rt ? NET.code : ''; return r; });
  worldRoster = wrap(worldRoster, function (orig) { const L = orig(); const me = worldMe(); for (const row of L) { if (row[0] === ONL.myId) row[6] = me.rt || 0; else { const P = ONL.players.get(row[0]); row[6] = P ? P.rt || 0 : 0; } } return L; });
  worldPos = wrap(worldPos, function (orig, o) { const r = orig(o); if (o.al) r.al = o.al; return r; });
  ONL.riftSeen = new Set();
  function worldRiftNotice() {
    const p = G.player; if (!p || inTitle || p.dead || !G.zone || !ZONES[G.zone.id] || !ZONES[G.zone.id].safe || NET.on() && !NET.auto) return;
    for (const r of ONL.roster || []) { const [id, n, c, lv, zn, pt, rt] = r; if (id === ONL.myId || !rt || !pt) continue; const key = id + pt; if (ONL.riftSeen.has(key)) continue; ONL.riftSeen.add(key);
      worldSys(`${n} opened a Tier ${rt} rift.`); worldAsk(`${n} opened a Tier ${rt} rift. Join them?`, 'Join', () => netJoinRift(pt)); }
  }
  worldRender = wrap(worldRender, function (orig, ...a) { const r = orig.apply(this, a); try { worldRiftNotice(); const el = $('#pWorld'); if (el && !el.hidden) for (const row of ONL.roster || []) { const [id, n, , , , pt, rt] = row; if (!rt || !pt || id === ONL.myId) continue; const b = el.querySelector(`[data-tr="${CSS.escape(id)}"]`); if (!b) continue; const j = document.createElement('button'); j.className = 'btn'; j.textContent = LANGX.tr('Join rift') + ' ' + rt; j.onclick = () => { el.hidden = true; netJoinRift(pt); }; b.parentNode.insertBefore(j, b); } } catch (e) { console.warn('rift list', e); } return r; });
  try { for (const [a, b] of [['Join rift', 'Intră în rift'], ['Rift open to others.', 'Riftul e deschis și pentru alții.'], ['Entering the rift…', 'Intri în rift…'], ['Stepping into the rift…', 'Pășești în rift…'], ['The rift closed behind its opener.', 'Riftul s-a închis după cel care l-a deschis.'], ['That rift is closed now.', 'Riftul acela s-a închis.'], ['You are already in a rift.', 'Ești deja într-un rift.']]) LANGX.map.set(a, b);
    RO_PAT.unshift([/^(.+) opened a Tier (\d+) rift\. Join them\?$/, '$1 a deschis un rift de Tier $2. Intri și tu?'], [/^(.+) opened a Tier (\d+) rift\.$/, '$1 a deschis un rift de Tier $2.']); } catch (e) { }
}
window.__WME = () => worldMe(); window.__ON2 = { netAllies, netNearHero, netJoinRift, netHostRift };
window.__dh = (x, y) => { UI.mouse = [x, y]; detectHover(); const h = G.hover; return h ? (h.k || h.type || h.kind) : null; };
