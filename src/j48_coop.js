// ===================== v46: co-op party (up to 4 heroes) =====================
// One hero hosts. The host's game owns the monsters; every hero moves, fights and loots in their own game.
// Connection: WebRTC data channels through PeerJS (free public signalling + TURN). A 4-letter code joins a party.
// Host -> guests: zone changes, monster snapshots (10 per second), kills, monster projectiles, boss telegraphs, hits.
// Guests -> host: their hero's state, damage they deal, skill casts, travel requests.
// Loot is personal: each hero rolls their own drops when a monster dies. Monster life grows with the party size.
const NET = {
  role: null, code: '', myId: 'h', tx: null, peers: new Map(), puppets: new Map(), ghosts: new Map(), nid: 1, zk: 0, rs: 0, mySeed: 0,
  sendT: 0, _force: false, _respawn: false, _mon: null, status: '', MAXP: 4,
  on() { return !!this.role; }, host() { return this.role === 'host'; }, guest() { return this.role === 'guest'; },
  size() { return this.on() ? 1 + (this.host() ? this.peers.size : (this.ghosts.size)) : 1; },
  scale(n) { return 1 + 0.75 * (Math.max(1, n) - 1); },
};
const NETCOL = { cinder: 0xff8a30, rime: 0x9ad8ff, veilstep: 0xa080ff, marrowlance: 0xe8f0d0, gravecall: 0x66ff99, hexrot: 0xff3040, warhymn: 0xffd060, shatter: 0xffa040, dreadroar: 0xff5030, bloodrage: 0xff2020, emberrain: 0xff6a20, glacial: 0xbfe8ff, arclattice: 0xfff0a0, corpseburst: 0xe8dcc0, cleave: 0xffd0a0, tempest: 0xffe0c0 };
const r1 = v => Math.round(v * 10) / 10;

// ---------------- transport ----------------
// PeerJS for real play; a BroadcastChannel stand-in (localStorage hollowmarch_netlocal=1) lets two tabs test without a network.
function netLoadPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((res, rej) => {
    try { const s = document.createElement('script'); s.src = URL.createObjectURL(new Blob([PEERJS_SRC], { type: 'text/javascript' })); s.onload = () => window.Peer ? res() : rej(new Error('PeerJS did not load')); s.onerror = () => { try { (0, eval)(PEERJS_SRC); window.Peer = window.Peer || (window.peerjs && window.peerjs.Peer); window.Peer ? res() : rej(new Error('PeerJS did not load')); } catch (e) { rej(e); } }; document.head.appendChild(s); }
    catch (e) { rej(e); }
  }).then(() => { if (!window.Peer && window.peerjs) window.Peer = window.peerjs.Peer; });
}
const NETID = c => 'hollowmarch-v1-' + c;
function netTransport(isHost, code, ev) {
  let local = false; try { local = localStorage.getItem('hollowmarch_netlocal') === '1'; } catch (e) { }
  if (local) {
    const bc = new BroadcastChannel('hmnet-' + code), me = isHost ? 'host' : 'g' + Math.random().toString(36).slice(2, 8); let closed = false;
    bc.onmessage = e => { const m = e.data; if (closed || m.t !== me) return;
      if (m.open) { if (isHost) { bc.postMessage({ f: me, t: m.f, open: 1 }); ev.join(m.f); } else ev.open(); return; }
      if (m.close) { ev.leave(isHost ? m.f : 'host'); return; } ev.msg(isHost ? m.f : 'host', m.d); };
    setTimeout(() => { ev.ready(me); if (!isHost) bc.postMessage({ f: me, t: 'host', open: 1 }); }, 30);
    return { me, send(to, d) { if (!closed) bc.postMessage({ f: me, t: isHost ? to : 'host', d }); }, kick(to) { bc.postMessage({ f: me, t: to, close: 1 }); },
      close() { if (closed) return; if (!isHost) bc.postMessage({ f: me, t: 'host', close: 1 }); closed = true; bc.close(); } };
  }
  const conns = new Map(); let peer = null, closed = false;
  const bind = (id, c) => { conns.set(id, c); c.on('data', d => { if (!closed) ev.msg(id, d); }); c.on('close', () => { conns.delete(id); if (!closed) ev.leave(id); }); c.on('error', () => { }); };
  netLoadPeer().then(() => {
    peer = isHost ? new Peer(NETID(code), { debug: 0 }) : new Peer({ debug: 0 });
    peer.on('open', id => { ev.ready(id); if (!isHost) { const c = peer.connect(NETID(code), { reliable: true, serialization: 'json' }); c.on('open', () => { bind('host', c); ev.open(); }); c.on('error', e => ev.error(e)); setTimeout(() => { if (!conns.size && !closed) ev.error({ type: 'timeout' }); }, 15000); } });
    if (isHost) peer.on('connection', c => c.on('open', () => { if (NET.peers.size >= NET.MAXP - 1) { try { c.send({ t: 'full' }); } catch (e) { } setTimeout(() => c.close(), 300); return; } bind(c.peer, c); ev.join(c.peer); }));
    peer.on('error', e => ev.error(e));
    peer.on('disconnected', () => { if (!closed) try { peer.reconnect(); } catch (e) { } });
  }).catch(e => ev.error(e));
  return { me: null, send(to, d) { const c = conns.get(isHost ? to : 'host'); if (c && c.open) try { c.send(d); } catch (e) { } }, kick(to) { const c = conns.get(to); if (c) c.close(); }, close() { closed = true; for (const c of conns.values()) try { c.close(); } catch (e) { } try { peer && peer.destroy(); } catch (e) { } } };
}

// ---------------- start / stop ----------------
function netCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
function netHost() {
  if (NET.on() || !G.player) return; if (typeof ONL !== 'undefined' && ONL.on) { toast('Online, everyone on the same map already plays together.', '#c9a463'); return; } if (G.zone && G.zone.id === 'rift') { toast('Open the party outside a rift.', '#d77'); return; } NET.role = 'host'; NET.code = netCode(); NET.myId = 'h'; NET.status = 'Opening the party…'; NET.zk++;
  NET.tx = netTransport(true, NET.code, {
    ready: () => { NET.status = 'Party open. Share the code.'; netRender(); },
    join: id => { /* waits for hello */ },
    msg: (id, d) => netHostMsg(id, d),
    leave: id => netDropPeer(id, true),
    error: e => { if (e && e.type === 'unavailable-id') { NET.tx.close(); NET.role = null; netHost(); return; } const msg = netErr(e); if (e && (e.type === 'network' || e.type === 'server-error' || e.type === 'browser-incompatible' || e.type === 'socket-error' || !NET.peers.size)) { netStop(true); toast(msg, '#d77'); } NET.status = msg; netRender(); },
  });
  for (const m of G.zone.monsters) if (!m.nid) m.nid = NET.nid++;
  netRender(); netHud();
}
function netJoin(code) {
  code = (code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 4) { toast('The party code has 4 letters.', '#d77'); return; }
  if (NET.on() || !G.player) return; if (typeof ONL !== 'undefined' && ONL.on) { toast('Online, everyone on the same map already plays together.', '#c9a463'); return; } NET.role = 'guest'; NET.code = code; NET.status = 'Looking for the party…'; NET.mySeed = G.seed;
  NET.tx = netTransport(false, code, {
    ready: id => { NET.myId = id; },
    open: () => { NET.status = 'Connected. Waiting for the leader…'; netRender(); NET.tx.send('host', { t: 'hello', ...netMe() }); },
    msg: (id, d) => netGuestMsg(d),
    leave: () => { if (NET.auto) { netPromote(); return; } toast('The party leader left. You are back in your own world.', '#d7a'); netStop(); },
    error: e => { if (NET.auto) { netQuit(); return; } const msg = netErr(e); toast(msg, '#d77'); netStop(true); NET.status = msg; netRender(); },
  });
  netRender();
}
function netErr(e) { const t = e && e.type; if (t === 'peer-unavailable' || t === 'timeout') return 'No party with that code. Check the code and that the leader is online.'; if (t === 'network' || t === 'server-error' || t === 'socket-error') return 'Cannot reach the party server. Co-op needs an internet connection and works on the website or the installed app.'; if (t === 'browser-incompatible') return 'This browser cannot do co-op.'; return 'Connection problem' + (t ? ' (' + t + ')' : '') + '.'; }
function netStop(quiet) {
  if (!NET.on()) return; const wasGuest = NET.guest();
  try { if (NET.host()) for (const id of NET.peers.keys()) NET.tx.send(id, { t: 'bye' }); else NET.tx.send('host', { t: 'bye' }); } catch (e) { }
  const tx = NET.tx; setTimeout(() => { try { tx && tx.close(); } catch (e) { } }, 150);
  for (const g of NET.ghosts.values()) netGhostRemove(g); NET.ghosts.clear();
  for (const p of NET.peers.values()) if (p.g) netGhostRemove(p.g); NET.peers.clear();
  NET.role = null; NET.tx = null; NET.status = ''; NET.puppets.clear(); NET._stopT = Date.now();
  if (G.zone) netRescale();
  if (wasGuest && G.player && !inTitle) { // back to your own world
    for (const k in G.zones) { const z = G.zones[k]; if (z.group) scene.remove(z.group); } G.zones = {}; G.zone = null; G.seed = NET.mySeed || G.seed;
    const p = G.player; if (p.dead) { p.dead = false; p.anim = newAnim(); recalc(p); p.life = p.S.maxLife; $('#death').hidden = true; }
    changeZone(homeOf(p.zone && ZONES[p.zone] ? p.zone : 'town'), 'waypoint'); }
  if (!quiet) toast(wasGuest ? 'You left the party.' : 'The party is closed.', '#c9a463'); netRender(); netHud();
}
function netMe() { const p = G.player; const W = p.equip.rh, S = p.equip.lh; return { name: p.name, cls: p.cls, lvl: p.level, gr: (W ? W.base : '') + '|' + (S ? S.base : '') }; }

// ---------------- host ----------------
function netHostMsg(id, d) {
  let P = NET.peers.get(id);
  if (d.t === 'hello') {
    if (P) return; if (NET.peers.size >= NET.MAXP - 1) { NET.tx.send(id, { t: 'full' }); return; }
    P = { id, name: String(d.name || 'Hero').slice(0, 16), cls: CLASSES[d.cls] ? d.cls : 'warden', lvl: d.lvl | 0, gr: d.gr || '', known: new Set(), seen: G.time, st: null,
      proxy: { type: 'netp', netp: true, team: 'p', id, x: G.player.x, z: G.player.z, rad: 0.45, dead: false, def: 50, lvl: d.lvl | 0, life: 1, maxLife: 1 } };
    NET.peers.set(id, P); P.g = netGhostMake(id, P.name, P.cls, P.lvl, P.gr); P.g.x = P.proxy.x; P.g.z = P.proxy.z;
    NET.tx.send(id, { t: 'welcome', code: NET.code, ...netZoneMsg() });
    toast(`${P.name} joined the party.`, '#8fd18f'); AudioSys.play('quest', 0.6); netRescale(); netRender(); netHud(); return;
  }
  if (!P) return; P.seen = G.time;
  if (d.t === 'st') { const pr = P.proxy; if (d.fx) { if (d.zk === NET.zk) { fxReplay(d.fx); P.fxq = (P.fxq || []).concat(d.fx).slice(-120); } delete d.fx; } P.st = d; if (d.zk !== NET.zk) return; pr.x = d.x; pr.z = d.z; pr.dead = !!d.d; pr.def = d.df || pr.def; pr.lvl = d.lv || pr.lvl; pr.life = d.lf; pr.maxLife = d.lm; P.lvl = d.lv || P.lvl;
    if (d.gr && d.gr !== P.gr) { P.gr = d.gr; netGhostGear(P.g, d.gr); } netGhostState(P.g, d); return; }
  if (d.t === 'dm') { if (d.zk !== NET.zk) return; const m = G.zone.monsters.find(o => o.nid === d.n); if (m && !m.dead) { m.state = m.state === 'idle' ? 'chase' : m.state; damageMonster(m, d.p, P.proxy); } return; }
  if (d.t === 'cast') { netCastFX(d.s, d.x, d.z); for (const [oid] of NET.peers) if (oid !== id) NET.tx.send(oid, { t: 'cast', s: d.s, x: d.x, z: d.z }); return; }
  if (d.t === 'tr') { if (G.player.dead) { NET.tx.send(id, { t: 'note', m: 'The leader is down. Wait for them to rise.' }); return; } toast(`${P.name} leads the party onward.`, '#c9a463'); try { changeZone(d.id, d.e, d.o || {}); } catch (e) { console.warn('party travel', e); } return; }
  if (d.t === 'bye') { netDropPeer(id); return; }
}
function netDropPeer(id, lost) { const P = NET.peers.get(id); if (!P) return; NET.peers.delete(id); if (P.g) netGhostRemove(P.g); toast(`${P.name} ${lost ? 'lost the connection' : 'left the party'}.`, '#d7a'); netRescale(); netRender(); netHud(); }
function netZoneMsg() { const p = G.player; return { t: 'zone', id: G.zone.id, seed: G.seed, zk: NET.zk, rs: NET.rs, x: r1(p.x), z: r1(p.z), diff: p.difficulty || 0, tier: G.rift ? G.rift.tier : 0 }; }
function netRescale() { const k = NET.host() ? NET.scale(1 + NET.peers.size) : 1; if (!G.zone) return; for (const m of G.zone.monsters) { if (m.dead || m.puppet) continue; if (!m._base) m._base = m.maxLife; const nm = Math.round(m._base * k); if (nm !== m.maxLife) { m.life = Math.max(1, Math.round(m.life * nm / m.maxLife)); m.maxLife = nm; } } }
const NST = { idle: 0, walk: 1, attack: 2, cast: 3, spin: 2 };
function netHostTick(dt) {
  NET.sendT -= dt; if (NET.sendT > 0) return; NET.sendT = 0.1;
  const p = G.player, ms = G.zone.monsters;
  const me = { i: 'h', n: p.name, c: p.cls, lv: p.level, x: r1(p.x), z: r1(p.z), r: Math.round(p.rot * 100) / 100, ...netAnimOut(p.anim), lf: Math.round(p.life), lm: Math.round(p.S.maxLife), d: p.dead ? 1 : 0, gr: netMe().gr };
  me.fx = fxTake('p'); const heroes = typeof SRV !== 'undefined' && SRV.on ? [] : [me]; for (const P of NET.peers.values()) if (P.st) { heroes.push({ i: P.id, n: P.name, c: P.cls, lv: P.lvl, ...P.st, t: undefined, zk: undefined, fx: P.fxq && P.fxq.length ? P.fxq : undefined }); P.fxq = null; }
  for (const [id, P] of NET.peers) {
    if (G.time - P.seen > 12) { netDropPeer(id, true); continue; }
    const px = P.proxy.x, pz = P.proxy.z, list = [], defs = [], gone = [];
    for (const m of ms) { if (!m.nid) m.nid = NET.nid++; const near = Math.hypot(m.x - px, m.z - pz) < 44 || Math.hypot(m.x - p.x, m.z - p.z) < 30;
      if (!near && !P.known.has(m.nid) && !NET.auto) continue;
      if (!P.known.has(m.nid)) { P.known.add(m.nid); defs.push([m.nid, m.kind, m.lvl, m.name, (m.champ ? 1 : 0) | (m.unique ? 2 : 0) | (m.thrall ? 4 : 0), m.mods, m.tag || '', m.maxLife, m.dmg, r1(m.x), r1(m.z)]); }
      if (!near && !m.dead) continue;
      const A = m.anim; list.push([m.nid, r1(m.x), r1(m.z), Math.round(m.rot * 100) / 100, m.dead ? -1 : Math.max(0, Math.round(m.life)), NST[A.state] || 0, Math.round(((A.state === 'cast' ? A.cast : A.atk) || 0) * 100) / 100, m.immune ? 1 : 0, m.maxLife]); }
    if (P.known.size > ms.length) { const ids = new Set(ms.map(m => m.nid)); for (const n of P.known) if (!ids.has(n)) { gone.push(n); P.known.delete(n); } }
    NET.tx.send(id, { t: 'snap', zk: NET.zk, m: list, nd: defs.length ? defs : undefined, g: gone.length ? gone : undefined, h: heroes.filter(h => h.i !== id) });
  }
}
function netAnimOut(A) { return { a: A.state || 'idle', k: Math.round(((A.state === 'cast' ? A.cast : A.atk) || 0) * 100) / 100, sy: A.style || 'slash', sp: Math.round((A.speed || 3) * 10) / 10 }; }

// ---------------- guest ----------------
function netGuestMsg(d) {
  if (d.t === 'welcome' && NET.auto) { if (!G.zone || d.id !== G.zone.id) { netQuit(); return; } NET.status = 'In the party.'; netGuestZone(d); netHud(); return; }
  if (d.t === 'zone' && NET.auto) { if (!G.zone || d.id !== G.zone.id) { netQuit(); return; } if (d.zk !== NET.zk) { NET.status = 'In the party.'; netGuestZone(d); netHud(); } return; }
  if (d.t === 'bye' && NET.auto) { netPromote(); return; }
  if (d.t === 'welcome') { NET.code = d.code; NET.status = 'In the party.'; toast('You joined the party. The leader\'s world is yours now.', '#8fd18f'); AudioSys.play('quest', 0.6);
    for (const k in G.zones) { const z = G.zones[k]; if (z.group) scene.remove(z.group); } G.zones = {}; netGuestZone(d); netRender(); netHud(); return; }
  if (d.t === 'zone') { netGuestZone(d); return; }
  if (d.t === 'full') { toast('That party is full (4 heroes).', '#d77'); netStop(true); return; }
  if (d.t === 'bye') { toast('The party leader closed the party.', '#d7a'); netStop(true); return; }
  if (d.t === 'note') { toast(d.m, '#c9a463'); return; }
  if (d.zk !== undefined && d.zk !== NET.zk) return;
  if (d.t === 'snap') netGuestSnap(d);
  else if (d.t === 'kill') { const m = NET.puppets.get(d.n); if (m && !m.dead && NET.auto && Math.hypot(m.x - G.player.x, m.z - G.player.z) > 45) { netPuppetDie(m); return; } if (m && !m.dead) { m._netKill = true; m.x = d.x ?? m.x; m.z = d.z ?? m.z; try { killMonster(m, G.player); } finally { m._netKill = false; } } }
  else if (d.t === 'hit') { const p = G.player, m = NET.puppets.get(d.n) || null; if (p.dead) return; if (Math.random() * 100 < p.S.block) { AudioSys.play('block', 0.8); UI.floatText(p.x, 2.2, p.z, 'block', '#ccc'); return; } damagePlayer(d.p, m); }
  else if (d.t === 'proj') { const m = NET.puppets.get(d.n); spawnProjectile({ ...d.o, owner: m || { type: 'monster', x: d.o.x, z: d.o.z, status: null }, team: 'm' }); }
  else if (d.t === 'tg') { const m = NET.puppets.get(d.n); FX.telegraph(d.x, d.z, d.r, d.d, d.c, () => { const p = G.player; if (!p.dead && m && Math.hypot(p.x - d.x, p.z - d.z) < d.r + p.rad) { const dm = m.dmg || [5, 9]; damagePlayer({ phys: Math.round((dm[0] + dm[1]) * 0.8) }, m); } }); }
  else if (d.t === 'cast') netCastFX(d.s, d.x, d.z);
}
function netGuestZone(d) {
  const p = G.player; NET.zk = d.zk; NET.rs = d.rs;
  if (NET.auto) { for (const m of G.zone.monsters) G.zone.group.remove(m.mesh); G.zone.monsters = []; NET.puppets.clear(); return; }
  G.seed = d.seed;
  if (d.id === 'rift' && G.zones.rift) { if (G.zones.rift.group) scene.remove(G.zones.rift.group); delete G.zones.rift; }
  NET._force = true; try { changeZone(d.id, 'xy', { x: d.x + rnd(-1, 1), z: d.z + rnd(-1, 1) }); } finally { NET._force = false; }
  for (const m of G.zone.monsters) G.zone.group.remove(m.mesh); G.zone.monsters = []; NET.puppets.clear();
  if (p.dead) { $('#death').hidden = true; p.dead = false; p.anim = newAnim(); recalc(p); p.life = p.S.maxLife; p.mana = p.S.maxMana; }
}
function netGuestSnap(d) {
  const z = G.zone;
  if (d.nd) for (const D of d.nd) { const [nid, kind, lvl, name, fl, mods, tag, maxLife, dmg, x, zz] = D; if (NET.puppets.has(nid) || !MONSTERS[kind]) continue;
    let m; try { m = spawnMonster(z, kind, x, zz, lvl, { name, champ: !!(fl & 1), unique: !!(fl & 2), mods: mods || [], tag: tag || undefined }); } catch (e) { console.warn('puppet', kind, e); continue; }
    m.nid = nid; m.puppet = true; m.thrall = !!(fl & 4); m.maxLife = m.life = maxLife; if (dmg) m.dmg = dmg; m.tx = x; m.tz = zz; m.trot = m.rot; m.state = 'idle'; NET.puppets.set(nid, m); }
  if (d.g) for (const n of d.g) { const m = NET.puppets.get(n); if (m) { z.group.remove(m.mesh); z.monsters = z.monsters.filter(o => o !== m); NET.puppets.delete(n); } }
  for (const s of d.m) { const [nid, x, zz, rot, life, st, k, imm, ml] = s; const m = NET.puppets.get(nid); if (!m) continue;
    m.tx = x; m.tz = zz; m.trot = rot; m.immune = !!imm; if (ml) m.maxLife = ml; m.nst = st; m.nk = k; m.seenT = G.time;
    if (life < 0) { if (!m.dead && !m._dying) { m._dying = true; m._netKill = true; try { killMonster(m, G.player); } finally { m._netKill = false; } } }
    else { if (m.dead) { m.dead = false; m._dying = false; m.anim = newAnim(); } m.life = Math.max(1, life); if (life > 0 && m.state === 'idle' && st) m.state = 'chase'; } }
  const ids = new Set(); for (const h of d.h || []) { ids.add(h.i); let g = NET.ghosts.get(h.i); if (!g) { g = netGhostMake(h.i, h.n, h.c, h.lv, h.gr); g.x = h.x; g.z = h.z; NET.ghosts.set(h.i, g); netHud(); } if (h.gr !== g.gr) netGhostGear(g, h.gr); g.lvl = h.lv; netGhostState(g, h); if (h.fx) fxReplay(h.fx); }
  for (const [i, g] of NET.ghosts) if (!ids.has(i)) { netGhostRemove(g); NET.ghosts.delete(i); netHud(); }
}
function netGuestTick(dt) {
  NET.sendT -= dt; if (NET.sendT > 0) return; NET.sendT = 0.1; const p = G.player;
  NET.tx.send('host', { t: 'st', fx: fxTake('p'), zk: NET.zk, x: r1(p.x), z: r1(p.z), r: Math.round(p.rot * 100) / 100, ...netAnimOut(p.anim), lf: Math.round(p.life), lm: Math.round(p.S.maxLife), d: p.dead ? 1 : 0, df: Math.round(p.S.def), lv: p.level, gr: netMe().gr });
}
function netPuppetUpdate(m, dt) {
  const A = m.anim, p = G.player; A.t += dt; if (A.hurt > 0) A.hurt -= dt * 2.5;
  const vis = Math.hypot(p.x - m.x, p.z - m.z) < 36; m.mesh.visible = vis && !(m.dead && G.time - m.deathT > 100);
  if (m.dead) { if (vis && A.deadT < 1) { A.deadT += dt; animRig(m.rig, A, dt); } return; }
  const k = Math.min(1, dt * 10), ox = m.x, oz = m.z; if (m.tx !== undefined) { const far = Math.hypot(m.tx - m.x, m.tz - m.z) > 6; m.x = far ? m.tx : m.x + (m.tx - m.x) * k; m.z = far ? m.tz : m.z + (m.tz - m.z) * k; m.rot = angleLerp(m.rot, m.trot, k); }
  const st = m.nst || 0; A.state = st === 2 ? 'attack' : st === 3 ? 'cast' : st === 1 ? 'walk' : 'idle'; if (st === 2) A.atk = m.nk || 0; if (st === 3) A.cast = m.nk || 0; A.speed = Math.max(m.spd * 0.6, Math.hypot(m.x - ox, m.z - oz) / Math.max(dt, 1e-3));
  if (m.status.chill > 0) m.status.chill -= dt; if (m.status.stun > 0) m.status.stun -= dt; if (m.status.hex > 0) m.status.hex -= dt;
  if (vis) { m.mesh.position.set(m.x, 0, m.z); m.mesh.rotation.y = m.rot; animRig(m.rig, A, dt); }
}

// ---------------- other heroes (ghosts) ----------------
function netGhostMake(id, name, cls, lvl, gr) {
  const rig = buildHumanoid(MODEL_PRESETS[cls] || MODEL_PRESETS.warden); const g = { id, name, cls, lvl, gr: '', rig, mesh: rig.root, anim: newAnim(), x: 0, z: 0, rot: 0, tx: 0, tz: 0, trot: 0, lf: 1, lm: 1, d: 0, cv: null, lab: null, lk: '' };
  scene.add(rig.root); netGhostGear(g, gr);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })); sp.scale.set(3.0, 0.75, 1); sp.position.y = 2.7; sp.renderOrder = 999; rig.root.add(sp); g.cv = cv; g.tex = tex; g.lab = sp;
  netGhostLabel(g); return g;
}
function netGhostLabel(g) { const pct = g.d ? 0 : Math.max(0, Math.min(1, g.lf / Math.max(1, g.lm))), key = g.name + g.lvl + Math.round(pct * 40) + g.d; if (key === g.lk) return; g.lk = key;
  const c = g.cv.getContext('2d'); c.clearRect(0, 0, 256, 64); c.font = 'bold 22px Grenze,Georgia,serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#000'; const t = `${g.name} · ${g.lvl}`; c.strokeText(t, 128, 24); c.fillStyle = '#9fe39f'; c.fillText(t, 128, 24);
  c.fillStyle = '#000a'; c.fillRect(48, 36, 160, 12); c.fillStyle = g.d ? '#555' : pct > 0.35 ? '#c0302a' : '#ff5a2a'; c.fillRect(50, 38, 156 * pct, 8); g.tex.needsUpdate = true; }
function netGhostGear(g, gr) { g.gr = gr || ''; const [w, s] = g.gr.split('|'); try { refreshPlayerGear({ rig: g.rig, equip: { rh: w && BASES[w] ? { base: w } : null, lh: s && BASES[s] ? { base: s } : null } }); } catch (e) { } }
function netGhostState(g, h) { g.tx = h.x; g.tz = h.z; g.trot = h.r; g.lf = h.lf; g.lm = h.lm; if (h.d && !g.d) { g.anim.dead = true; g.anim.deadT = 0; } if (!h.d && g.d) g.anim = newAnim(); g.d = h.d; g.as = h.a; g.ak = h.k; g.sy = h.sy; g.sp = h.sp; if (h.lv) g.lvl = h.lv; if (h.n) g.name = h.n; }
function netGhostRemove(g) { if (g && g.mesh) scene.remove(g.mesh); }
function netGhostTick(g, dt) {
  const A = g.anim, k = Math.min(1, dt * 10); A.t += dt;
  if (Math.hypot(g.tx - g.x, g.tz - g.z) > 8) { g.x = g.tx; g.z = g.tz; } else { g.x += (g.tx - g.x) * k; g.z += (g.tz - g.z) * k; } g.rot = angleLerp(g.rot, g.trot || 0, k);
  if (g.d) { A.dead = true; A.deadT += dt; } else { A.dead = false; A.state = g.as || 'idle'; if (A.state === 'attack' || A.state === 'spin') A.atk = g.ak || 0; if (A.state === 'cast') A.cast = g.ak || 0; A.style = g.sy || A.style; A.speed = g.sp || 3; }
  g.mesh.position.set(g.x, 0, g.z); g.mesh.rotation.y = g.rot; animRig(g.rig, A, dt); netGhostLabel(g);
}
function netCastFX(s, x, z) { return; const c = NETCOL[s] || 0xffe0a0; try { FX.burst(x, 1, z, c, 40, 5, { size: 0.45 }); FX.ring(x, z, c, 2.2, 0.4); } catch (e) { } }

// ---------------- hooks into the game ----------------
simStep = wrap(simStep, function (orig, dt) {
  orig(dt); if (!NET.on() || !G.zone) return;
  try { if (NET.host()) netHostTick(dt); else netGuestTick(dt); } catch (e) { console.warn('net tick', e); }
  for (const g of (NET.host() ? [...NET.peers.values()].map(P => P.g) : NET.ghosts.values())) if (g) netGhostTick(g, dt);
});
// the world never pauses while friends are in it
UI.update = wrap(UI.update, function (orig, ...a) { if (NET.on() && G.paused && G.player && !inTitle) G.paused = false; return orig.apply(this, a); });
updateMonster = wrap(updateMonster, function (orig, m, dt) {
  if (m.puppet) return netPuppetUpdate(m, dt);
  if (NET.host() && NET.peers.size) { if (m.state === 'idle' && !m.dead) { const p = G.player; if (Math.hypot(p.x - m.x, p.z - m.z) > 46) { for (const P of NET.peers.values()) { const q = P.proxy; if (!q.dead && Math.hypot(q.x - m.x, q.z - m.z) < m.aggro) { m.state = 'chase'; break; } } } }
    NET._mon = m; try { return orig(m, dt); } finally { NET._mon = null; } }
  return orig(m, dt);
});
pickTarget = wrap(pickTarget, function (orig, m) { const r = orig(m); if (!NET.host() || !NET.peers.size) return r; let [best, bd] = r; for (const P of NET.peers.values()) { const q = P.proxy; if (q.dead) continue; const d = Math.hypot(q.x - m.x, q.z - m.z); if (d < bd - 1 || !best) { bd = d; best = q; } } return [best, bd]; });
hitTarget = wrap(hitTarget, function (orig, t, pkt, src) { if (t && t.netp) { if (NET.host()) NET.tx.send(t.id, { t: 'hit', zk: NET.zk, n: src && src.nid, p: monOut(src, pkt) }); return 0; } return orig(t, pkt, src); });
spawnMonster = wrap(spawnMonster, function (orig, ...a) { const m = orig(...a); if (NET.host() && m) { m.nid = NET.nid++; if (NET.peers.size) { m._base = m.maxLife; m.maxLife = m.life = Math.round(m.maxLife * NET.scale(1 + NET.peers.size)); } } return m; });
killMonster = wrap(killMonster, function (orig, m, ...a) {
  if (m.puppet && !m._netKill) { m.life = Math.max(1, m.life); return; } // a guest's blow only lands for real in the leader's world
  const r = orig(m, ...a); if (NET.host() && m.nid) for (const id of NET.peers.keys()) NET.tx.send(id, { t: 'kill', zk: NET.zk, n: m.nid, x: r1(m.x), z: r1(m.z) }); return r; });
damageMonster = wrap(damageMonster, function (orig, m, pkt, src) {
  if (m.puppet && NET.guest()) { if (m.dead) return 0; const r = orig(m, pkt, src); if (r > 0 || m.immune) NET.tx.send('host', { t: 'dm', zk: NET.zk, n: m.nid, p: pkt }); return r; }
  return orig(m, pkt, src); });
spawnProjectile = wrap(spawnProjectile, function (orig, o) { const r = orig(o);
  if (NET.host() && NET.peers.size && o && o.team === 'm' && o.owner && o.owner.nid) { const c = {}; for (const k in o) { const v = o[k]; if (k === 'owner' || k === 'mesh' || k === 'hit' || typeof v === 'function') continue; if (v && typeof v === 'object' && k !== 'pkt') continue; c[k] = v; } for (const id of NET.peers.keys()) NET.tx.send(id, { t: 'proj', zk: NET.zk, n: o.owner.nid, o: c }); }
  return r; });
FX.telegraph = wrap(FX.telegraph, function (orig, x, z, r, dur, color, onDone) { const res = orig.call(this, x, z, r, dur, color, onDone);
  if (NET.host() && NET.peers.size && NET._mon && NET._mon.nid) for (const id of NET.peers.keys()) NET.tx.send(id, { t: 'tg', zk: NET.zk, n: NET._mon.nid, x: r1(x), z: r1(z), r, d: dur, c: typeof color === 'number' ? color : 0xff5030 });
  return res; });
startCast = wrap(startCast, function (orig, p, skill, x, z, target) { const ok = orig(p, skill, x, z, target); if (ok && NET.on() && p === G.player && skill !== 'attack') { if (NET.host()) { for (const id of NET.peers.keys()) NET.tx.send(id, { t: 'cast', s: skill, x: r1(x), z: r1(z) }); } else NET.tx.send('host', { t: 'cast', s: skill, x: r1(x), z: r1(z) }); } return ok; });
changeZone = wrap(changeZone, function (orig, id, entry, opt = {}) {
  if (NET.auto && !NET._force) { netQuit(); return orig(id, entry, opt); }
  if (NET.guest() && !NET._force) {
    if (NET._respawn) { const L = NET.ghosts.get('h'); const p = G.player; if (L) { p.x = L.x + rnd(-1, 1); p.z = L.z + rnd(-1, 1); } return; }
    NET.tx.send('host', { t: 'tr', id, e: entry, o: opt }); toast('The party travels together…', '#c9a463'); return; }
  if (NET.host() && id === 'rift') NET.rs = Math.floor(Math.random() * 1e9);
  const r = orig(id, entry, opt);
  if (NET.host()) { NET.zk++; for (const P of NET.peers.values()) { P.known.clear(); P.proxy.x = G.player.x; P.proxy.z = G.player.z; NET.tx.send(P.id, netZoneMsg()); } for (const m of G.zone.monsters) if (!m.nid) m.nid = NET.nid++; netRescale(); }
  return r;
});
// rift layouts use a random seed; in a party the leader's seed is shared so every hero walks the same rift
generateZone = wrap(generateZone, function (orig, id) { if (!NET.on() || id !== 'rift') return orig(id); const R = RNG(NET.rs || 1), mr = Math.random; Math.random = R; try { return orig(id); } finally { Math.random = mr; } });
respawn = wrap(respawn, function (orig, ...a) { if (NET.auto) { netQuit(); return orig(...a); } if (!NET.guest()) return orig(...a); NET._respawn = true; try { return orig(...a); } finally { NET._respawn = false; } });
// a guest's save keeps their own world seed
saveGame = wrap(saveGame, function (orig, ...a) { if (!NET.guest()) return orig(...a); const s = G.seed; G.seed = NET.mySeed || s; try { return orig(...a); } finally { G.seed = s; } });
showTitle = wrap(showTitle, function (orig, ...a) { if (NET.on()) netStop(true); return orig(...a); });

// ---------------- party window + HUD ----------------
function netRender() {
  let el = $('#pParty'); if (!el) return; if (el.hidden) return;
  const me = G.player, rows = [];
  if (NET.on()) { rows.push(`<div class="prow"><b>${esc(NET.host() ? me.name : (NET.ghosts.get('h') || {}).name || 'Leader')}</b> <span>${NET.host() ? 'you · leader' : 'leader'}</span></div>`);
    if (NET.host()) for (const P of NET.peers.values()) rows.push(`<div class="prow"><b>${esc(P.name)}</b> <span>${esc(CLASSES[P.cls].name)} · ${P.lvl}</span></div>`);
    else { rows.push(`<div class="prow"><b>${esc(me.name)}</b> <span>you</span></div>`); for (const [i, g] of NET.ghosts) if (i !== 'h') rows.push(`<div class="prow"><b>${esc(g.name)}</b> <span>${esc(CLASSES[g.cls] ? CLASSES[g.cls].name : '')} · ${g.lvl}</span></div>`); } }
  el.innerHTML = `<button class="x" data-close>×</button><h2>${LANGX.tr('Co-op party')}</h2>` + (NET.on()
    ? `${NET.host() ? `<div class="pcode-l">${LANGX.tr('Party code')}</div><div class="pcode">${NET.code}</div>` : ''}<div class="pstat">${esc(LANGX.tr(NET.status))}</div><div class="plist">${rows.join('')}</div><div class="pbtns"><button class="btn" id="bPLeave">${LANGX.tr(NET.host() ? 'Close the party' : 'Leave the party')}</button></div>`
    : `<div class="pstat">${esc(LANGX.tr(NET.status || 'Play with up to 3 friends. Monsters grow stronger with each hero, and every hero gets their own loot and experience.'))}</div>
       <div class="pbtns"><button class="btn" id="bPHost">${LANGX.tr('Host a party')}</button></div>
       <div class="pjoin"><input id="pCode" maxlength="4" placeholder="ABCD" autocomplete="off" autocapitalize="characters"><button class="btn" id="bPJoin">${LANGX.tr('Join')}</button></div>
       <div class="phint">${LANGX.tr('Guests play in the leader\'s world. Your hero, items and progress stay yours and are saved as usual.')}</div>`);
  el.querySelector('[data-close]').onclick = () => { el.hidden = true; };
  const h = $('#bPHost'), j = $('#bPJoin'), l = $('#bPLeave');
  if (h) h.onclick = () => { AudioSys.play('click'); netHost(); };
  if (j) j.onclick = () => { AudioSys.play('click'); netJoin($('#pCode').value); };
  if (l) l.onclick = () => { AudioSys.play('click'); netStop(); };
  const ci = $('#pCode'); if (ci) { ci.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') netJoin(ci.value); }); ci.addEventListener('input', () => { ci.value = ci.value.toUpperCase(); }); }
}
function netOpen() { let el = $('#pParty'); if (!el) { el = document.createElement('div'); el.id = 'pParty'; el.className = 'party-modal'; document.body.appendChild(el); ['mousedown', 'touchstart', 'pointerdown', 'click', 'keydown'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true })); } el.hidden = false; netRender(); }
function netHud() {
  let h = $('#partyHud'); if (!NET.on()) { if (h) h.remove(); return; }
  if (!h) { h = document.createElement('div'); h.id = 'partyHud'; document.body.appendChild(h); h.onclick = netOpen; }
  const list = NET.host() ? [...NET.peers.values()].map(P => P.g) : [...NET.ghosts.values()];
  h.innerHTML = `<div class="ph-t">${NET.auto ? LANGX.tr('Here with you') : LANGX.tr('Party') + ' · ' + NET.code}</div>` + list.filter(Boolean).map(g => `<div class="ph-r" data-i="${esc(g.id)}"><span>${esc(g.name)}</span><i><b style="width:0%"></b></i></div>`).join('');
}
setInterval(() => { const h = $('#partyHud'); if (!h || !NET.on()) return; const list = NET.host() ? [...NET.peers.values()].map(P => P.g) : [...NET.ghosts.values()];
  for (const g of list) { if (!g) continue; const r = h.querySelector(`[data-i="${CSS.escape(g.id)}"] b`); if (r) { r.style.width = (g.d ? 0 : Math.max(0, Math.min(100, g.lf / Math.max(1, g.lm) * 100))) + '%'; } } }, 300);
{ const st = document.createElement('style'); st.textContent = `
.party-modal{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:90;width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 24px);overflow:auto;background:linear-gradient(#1c150e,#0f0b07);border:1px solid #6a5434;border-radius:6px;box-shadow:0 10px 40px #000c;padding:14px 16px 16px;color:#e8dcc0;font:15px Grenze,Georgia,serif}
.party-modal h2{margin:0 0 10px;text-align:center;color:#c9a463;font-size:20px}.party-modal .x{position:absolute;right:8px;top:6px}
.party-modal .pcode-l{text-align:center;font-size:12px;color:#a8987a;text-transform:uppercase;letter-spacing:2px}.party-modal .pcode{text-align:center;font-size:40px;letter-spacing:10px;color:#ffd780;margin:2px 0 8px;font-family:monospace}
.party-modal .pstat{font-size:14px;color:#cdbf9f;margin:6px 0 10px;text-align:center}.party-modal .phint{font-size:12px;color:#8f8268;margin-top:10px;text-align:center}
.party-modal .pbtns{display:flex;gap:8px;justify-content:center;margin:8px 0}.party-modal .btn{min-height:46px;padding:0 18px;font-size:16px}
.party-modal .pjoin{display:flex;gap:8px;justify-content:center;margin-top:6px}.party-modal .pjoin input{width:120px;font:24px monospace;letter-spacing:6px;text-align:center;text-transform:uppercase;background:#0a0806;color:#ffd780;border:1px solid #6a5434;border-radius:4px;padding:4px}
.party-modal .plist{display:flex;flex-direction:column;gap:4px;margin:6px 0}.party-modal .prow{display:flex;justify-content:space-between;padding:6px 10px;background:#ffffff08;border:1px solid #3a2e1e;border-radius:4px}.party-modal .prow span{color:#a8987a;font-size:13px}
#partyHud{position:fixed;left:10px;top:64px;z-index:40;display:flex;flex-direction:column;gap:4px;font:12px Grenze,Georgia,serif;color:#e8dcc0;cursor:pointer}
#partyHud .ph-t{color:#c9a463;font-size:11px;letter-spacing:1px;text-shadow:0 1px 2px #000}#partyHud .ph-r{background:#000a;border:1px solid #4a3a24;border-radius:3px;padding:3px 6px;min-width:110px}
#partyHud .ph-r span{display:block;text-shadow:0 1px 2px #000}#partyHud i{display:block;height:5px;background:#300;margin-top:2px}#partyHud i b{display:block;height:100%;background:#c0302a}
`; document.head.appendChild(st); }
try { UI_ICONS['two-shadows'] = "<path fill=\"currentColor\" d=\"M250.322 18.494c-25.06 3.26-47.158 32.267-47.158 69.346c0 20.453 7.06 38.57 17.502 51.166l10.123 12.213l-15.59 2.932c-13.676 2.574-23.794 9.896-32.272 21.547c-8.48 11.65-14.86 27.7-19.326 46.095c-8.23 33.9-9.916 75.216-10.143 111.275h44.007l11.883 159.512h96.37l10.514-159.512h41.88c-.013-36.448-.353-78.316-7.81-112.48c-4.042-18.524-10.176-34.575-18.777-46.12c-8.6-11.543-19.21-18.81-34.482-21.18l-15.912-2.468l10.037-12.59c9.99-12.533 16.7-30.436 16.7-50.392c0-39.537-24.776-69.268-52.352-69.268c-2.915 0-4.754-.135-5.196-.078zm178.608 1.078c-31.872-.534-61.166 26.473-71.084 63.49c-4.575 17.073-4.83 35.29-.817 51.108c-10.96 1.307-20.99 5.173-29.772 10.996c5.563 3.58 10.537 7.906 14.906 12.814c7.998-4.296 16.716-6.28 27.084-5.492l15.816 1.2l-6.615-14.415c-5.86-12.764-7.33-33.55-2.554-51.377c8.122-30.308 31.484-49.75 52.75-49.61q2.126.011 4.22.29l.01.002c.263.037 1.817.567 4.44 1.27c23.73 6.36 38.404 37.853 29.168 72.324c-4.66 17.392-15.965 34.567-27.02 42.73l-12.954 9.565l14.73 6.502c13.063 5.765 20.835 13.86 25.885 24.348s7.12 23.674 6.846 38.674c-.5 27.368-8.862 60.148-17.2 91.362l-36.864-9.88l-51.232 153.712l-42.69.11l-1.23 18.69l57.402-.146l49.914-149.758l37.946 10.166l2.42-9.025c9.022-33.677 19.603-71.135 20.22-104.89c.31-16.876-1.89-32.994-8.693-47.124c-5.016-10.417-12.696-19.57-23.065-26.622c10.814-11.607 19.228-27.125 23.637-43.58c11.288-42.13-6.228-85.52-42.38-95.21l-.003-.003c-1.106-.296-3.297-1.274-6.81-1.744h-.008l-2.838-.38l-.295.146c-1.09-.082-2.185-.226-3.27-.244zm-349.32.46c-4.49.056-9.02.665-13.538 1.876c-.095.026-.327.068-.44.094l-.575-.574l-5.76 2.377h-.002C27.32 36.99 13.11 77.635 23.69 117.12c4.574 17.073 13.46 32.977 24.845 44.67c-9.328 6.978-16.34 15.908-21.053 25.99c-6.507 13.924-8.973 29.83-9.11 46.6c-.27 33.543 8.753 71.01 17.82 104.845l2.42 9.027l40.02-10.727l51.11 149.454l60.46.153l-1.39-18.694l-45.7-.116l-52.446-153.37l-38.73 10.378c-8.028-30.892-15.098-63.467-14.875-90.8c.122-14.997 2.417-28.276 7.354-38.84c4.937-10.56 12.24-18.566 23.865-24.15l14.298-6.87l-12.94-9.176c-11.456-8.122-23.12-25.39-27.896-43.215c-8.66-32.315 3.867-62.596 24.653-71.188l.025-.01c.244-.1 1.86-.42 4.486-1.12h.002l.002-.003a34.7 34.7 0 0 1 9.072-1.175c21.47.027 44.263 19.06 52.344 49.223c4.66 17.392 3.46 37.92-2.035 50.517l-6.436 14.76l16.01-1.734c13.355-1.447 23.684 1.234 32.868 7.016c4.285-4.866 9.108-9.17 14.46-12.742a78 78 0 0 0-2.212-1.572c-9.55-6.512-20.777-10.598-33.283-11.522c3.562-15.46 3.09-33.105-1.318-49.56c-9.878-36.864-39.338-63.538-70.77-63.14z\"/>"; const st2 = document.createElement('style'); st2.textContent = `#bParty::before{-webkit-mask-image:${iconMask('two-shadows')};mask-image:${iconMask('two-shadows')}}`; document.head.appendChild(st2); } catch (e) { }
{ const tb = $('#topbar'), mb = $('#bMap'); if (tb && !$('#bParty')) { const b = document.createElement('button'); b.id = 'bParty'; b.className = mb ? mb.className : 'tb'; b.textContent = 'Party'; b.title = 'Co-op party'; b.onclick = e => { e.stopPropagation(); AudioSys.play('click'); netOpen(); }; if (mb) mb.before(b); else tb.appendChild(b); } }
try { for (const [a, b] of [['Party', 'Party'], ['Co-op party', 'Joc în echipă'], ['Party code', 'Codul echipei'], ['Host a party', 'Creează o echipă'], ['Join', 'Intră'], ['Close the party', 'Închide echipa'], ['Leave the party', 'Ieși din echipă'],
  ['Play with up to 3 friends. Monsters grow stronger with each hero, and every hero gets their own loot and experience.', 'Joacă cu până la 3 prieteni. Monștrii devin mai puternici cu fiecare erou, iar fiecare primește propriul loot și propria experiență.'],
  ["Guests play in the leader's world. Your hero, items and progress stay yours and are saved as usual.", 'Invitații joacă în lumea liderului. Eroul, itemele și progresul tău rămân ale tale și se salvează ca de obicei.'],
  ['Opening the party…', 'Se deschide echipa…'], ['Party open. Share the code.', 'Echipa e deschisă. Trimite codul prietenilor.'], ['Looking for the party…', 'Caut echipa…'], ['Connected. Waiting for the leader…', 'Conectat. Aștept liderul…'], ['In the party.', 'Ești în echipă.'],
  ['No party with that code. Check the code and that the leader is online.', 'Nu există o echipă cu acest cod. Verifică codul și dacă liderul e online.'], ['Cannot reach the party server. Co-op needs an internet connection and works on the website or the installed app.', 'Nu pot ajunge la serverul de echipe. Jocul în echipă are nevoie de internet și merge pe site sau în aplicația instalată.'],
  ['Open the party outside a rift.', 'Deschide echipa în afara unui rift.'], ['The party code has 4 letters.', 'Codul echipei are 4 caractere.'], ['That party is full (4 heroes).', 'Echipa e plină (4 eroi).'], ['The party travels together…', 'Echipa călătorește împreună…'], ['You left the party.', 'Ai ieșit din echipă.'], ['The party is closed.', 'Echipa s-a închis.'],
  ["You joined the party. The leader's world is yours now.", 'Ai intrat în echipă. Acum joci în lumea liderului.'], ['The party leader left. You are back in your own world.', 'Liderul a plecat. Te-ai întors în lumea ta.'], ['The party leader closed the party.', 'Liderul a închis echipa.'], ['The leader is down. Wait for them to rise.', 'Liderul a căzut. Așteaptă să se ridice.']]) LANGX.map.set(a, b);
  RO_PAT.unshift([/^(.+) joined the party\.$/, '$1 a intrat în echipă.'], [/^(.+) left the party\.$/, '$1 a ieșit din echipă.'], [/^(.+) lost the connection\.$/, '$1 a pierdut conexiunea.'], [/^(.+) leads the party onward\.$/, '$1 duce echipa mai departe.']); } catch (e) { }
window.__NET = { NET, netHost, netJoin, netStop, netOpen, dmg: (m, pkt) => damageMonster(m, pkt, G.player) };

// ---------------- automatic shared maps (online world) ----------------
// Online, the world relay names one player per map as its "keeper" (the first to arrive). Everyone else on that map joins
// the keeper's game automatically, so all heroes on a map fight the same monsters. When the keeper leaves the map,
// the others keep the monsters and the relay names a new keeper.
function netHostAuto(code) {
  if (NET.on() || !G.player) return; NET.auto = true; NET.role = 'host'; NET.code = code; NET.myId = 'h'; NET.status = 'In the party.'; NET.zk++; NET.MAXP = 8;
  NET.tx = netTransport(true, code, { ready: () => { }, join: () => { }, msg: (id, d) => netHostMsg(id, d), leave: id => netDropPeer(id, true),
    error: e => { console.warn('map keeper', e && e.type); netQuit(); } });
  for (const m of G.zone.monsters) if (!m.nid) m.nid = NET.nid++; netHud();
}
function netJoinAuto(code) {
  if (NET.on() || !G.player) return; NET.auto = true; NET.role = 'guest'; NET.code = code; NET.status = 'Joining…'; NET.MAXP = 8;
  NET.tx = netTransport(false, code, { ready: id => { NET.myId = id; }, open: () => { if (NET.tx) NET.tx.send('host', { t: 'hello', ...netMe() }); }, msg: (id, d) => netGuestMsg(d),
    leave: () => netPromote(), error: e => { console.warn('map join', e && e.type); netQuit(); } });
}
// leave the shared map quietly (no travel, no messages to the player)
function netQuit() {
  if (!NET.on()) { NET.auto = false; return; }
  try { if (NET.host()) for (const id of NET.peers.keys()) NET.tx.send(id, { t: 'bye' }); else NET.tx.send('host', { t: 'bye' }); } catch (e) { }
  const tx = NET.tx; setTimeout(() => { try { tx && tx.close(); } catch (e) { } }, 150);
  for (const g of NET.ghosts.values()) netGhostRemove(g); NET.ghosts.clear();
  for (const P of NET.peers.values()) if (P.g) netGhostRemove(P.g); NET.peers.clear();
  const wasGuest = NET.guest(); NET.role = null; NET.tx = null; NET.auto = false; NET.authId = ''; NET.MAXP = 4;
  if (wasGuest && G.zone) netPromoteMonsters(); else NET.puppets.clear();
  if (G.zone) netRescale(); netHud();
}
// the puppets I was shown become my own monsters, so the fight goes on
function netPromoteMonsters() { for (const m of NET.puppets.values()) { m.puppet = false; delete m.tx; delete m.tz; delete m.trot; m._base = 0; if (!m.dead) { m.busy = 0; m.onFire = null; m.home = [m.x, m.z]; } } NET.puppets.clear(); }
function netPromote() { if (!NET.auto) return; netQuit(); if (typeof ONL !== 'undefined') ONL.authT = 0; }
function netPuppetDie(m) { m.dead = true; m.life = 0; m.anim.dead = true; m.anim.deadT = 0; m.deathT = G.time; }
// the world relay tells me who keeps my map
function netAuth(au, myWorldId) {
  if (!G.player || inTitle || !G.zone) return; const want = au || '';
  if (!want) { if (NET.auto) netQuit(); NET.authId = ''; return; }
  if (want === myWorldId) { if (NET.auto && NET.host()) return; if (NET.auto) netQuit(); NET.authId = want; netHostAuto('Z' + myWorldId.replace(/[^A-Za-z0-9]/g, '').slice(0, 24)); return; }
  if (NET.auto && NET.guest() && NET.authId === want) return;
  if (NET.on() && !NET.auto) return; // a manual party is running
  if (NET.auto) netQuit(); NET.authId = want; netJoinAuto('Z' + want.replace(/[^A-Za-z0-9]/g, '').slice(0, 24));
}
