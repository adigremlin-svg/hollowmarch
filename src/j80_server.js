// ===================== v88: dedicated server mode =====================
// The same game, opened by the server (server/hollowmarch-server.js) with ?srv=world or ?srv=keep&z=<map>&dk=<d.T>.
// - srv=world: the always-on world relay ("hub"). It has no hero anyone sees; players who are the hub hand it over to it.
// - srv=keep: keeps one map for one difficulty. It is always chosen as that map's keeper, so all players on the map
//   are guests of the server and fight its monsters. Its own hero is invisible and never targeted.
// Nothing is drawn on the server: the simulation runs on a timer and the renderer is never called.
const SRV = (() => { let q = null; try { q = new URLSearchParams(location.search); } catch (e) { }
  const m = q && q.get('srv'); return { hz: Math.min(60, Math.max(5, +(q && q.get('hz')) || 30)), on: m === 'world' || m === 'keep', mode: m || '', z: (q && q.get('z')) || '', dk: (q && q.get('dk')) || '0.0', started: false, ready: false, err: '' }; })();
if (SRV.on) {
  try { localStorage.setItem('hollowmarch_online', '1'); } catch (e) { }
  // no drawing, no audio, no saves on the server
  loop = wrap(loop, function (orig, now) { /* the server ticks in srvTick */ });
  saveGame = wrap(saveGame, function () { });
  spawnMerc = wrap(spawnMerc, function () { return null; });
  spawnPet = wrap(spawnPet, function () { if (G.pet) { scene.remove(G.pet.mesh); G.pet = null; } });
  try { AudioSys.enabled = false; } catch (e) { }
  // the server's hero does not count as a party member when monster life grows with the party
  { const sc = NET.scale.bind(NET); NET.scale = n => sc(Math.max(1, n - 1)); }
  showTitle = wrap(showTitle, function (orig, ...a) { const r = orig(...a); if (!SRV.started) { SRV.started = true; setTimeout(srvBegin, 50); } return r; });
  // v101: the world relay also keeps a map (saves a whole browser page on small machines); while it does, it counts as a keeper
  worldMe = wrap(worldMe, function (orig) { const r = orig(); r.sv = SRV.mode === 'world' && SRV.z ? 'keep' : SRV.mode; if (SRV.mode === 'keep' || SRV.z) { r.zn = SRV.z; r.dk = SRV.dk; r.zt = 1; } return r; });
}
function srvBegin() {
  try {
    G.seed = 1; const p = createPlayer('warden', SRV.mode === 'world' ? 'World' : 'Keeper'); p.tut = -1; p.petOn = false;
    const [d, T] = SRV.dk.split('.').map(v => +v || 0); p.difficulty = d; p.maxDiff = Math.max(d, 2); p.torment = T;
    ensureStash(p); beginGame(p);
    G.summons.forEach(s => scene.remove(s.mesh)); G.summons = [];
    if (SRV.mode === 'keep' && ZONES[SRV.z] && SRV.z !== 'rift') { changeZone(SRV.z, 'start'); SRV.fresh = true; }
    p.dead = true; SRV.ready = true; console.info('[srv] ready', SRV.mode, G.zone && G.zone.id, SRV.dk);
  } catch (e) { SRV.err = String(e && e.stack || e); console.error('[srv] begin', e); }
  let last = performance.now();
  setInterval(() => { const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!G.player || !G.zone || inTitle) return; G.player.dead = true; G.paused = false;
    try { for (let t = dt; t > 1e-4; t -= 0.05) simStep(Math.min(0.05, t)); } catch (e) { console.warn('[srv] tick', e); } }, Math.round(1000 / SRV.hz));
}
// v98: a warm keeper switches maps in place (no page load): the server program keeps a keeper open in town and points it
// at a map as soon as a player enters it. z = '' sends it back to town, idle.
function srvRetarget(z, dk) {
  try {
    if (NET.on()) netQuit(); const p = G.player; if (!p) return false;
    SRV.z = z && ZONES[z] && z !== 'rift' ? z : ''; SRV.dk = dk || '0.0';
    const [d, T] = SRV.dk.split('.').map(v => +v || 0); p.difficulty = d; p.maxDiff = Math.max(d, 2); p.torment = T;
    for (const k in G.zones) { const Z = G.zones[k]; if (Z && Z.group) scene.remove(Z.group); } G.zones = {}; G.zone = null;
    changeZone(SRV.z || 'town', 'start'); p.dead = true;
    SRV.fresh = !!SRV.z; clearTimeout(SRV.freshT); SRV.freshT = 0; ONL.zt = 1; ONL.sendT = 0;
    console.info('[srv] now keeping', SRV.z || '(idle)', SRV.dk); return true;
  } catch (e) { SRV.err = String(e && e.stack || e); console.error('[srv] retarget', e); return false; }
}
// status for the server program
window.__SRV = { SRV, retarget: srvRetarget, fake(id, o) { if (SRV.on) ONL.players.set(id, { ...o, id, seen: Date.now() }); }, info() { const humans = [...ONL.players.values()].filter(P => !P.sv);
  return { mode: SRV.mode, ready: SRV.ready, err: SRV.err, online: ONL.on, hub: ONL.hub, zone: G.zone ? G.zone.id : '', keeper: NET.host() && !!NET.auto, guests: NET.peers.size,
    players: humans.map(P => ({ n: P.n, zn: P.zn, dk: P.dk || '0.0' })), roster: (ONL.roster || []).map(r => r[1]), maps: [...new Set(humans.filter(P => P.zn && shareZ(P.zn) && !isTownZ(P.zn)).map(P => P.zn + '#' + (P.dk || '0.0')))], bots: [...ONL.players.values()].filter(P => P.sv === 'keep').map(P => P.zn + '#' + (P.dk || '0.0')) }; } };
