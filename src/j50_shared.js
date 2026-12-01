// ===================== v48: one shared world (same maps for everyone, other heroes and their skills visible everywhere) =====================
// Skill visuals: while your own skill runs, every effect it draws (bursts, rings, bolts, beams, scorch marks, telegraphs),
// every projectile it fires and every sound it plays is recorded and sent to the other players, who replay them as
// pure visuals around your hero. Replayed effects never deal damage.
const FXREC = { depth: 0, skip: 0, q: { w: [], p: [] }, replaying: false };
function fxOn() { return FXREC.depth > 0 && !FXREC.skip && !FXREC.replaying && ((typeof ONL !== 'undefined' && ONL.on) || NET.on()); }
function fxPush(ev) { for (const k of ['w', 'p']) { const q = FXREC.q[k]; if (q.length < 200) q.push(ev); } }
function fxTake(k) { const q = FXREC.q[k]; if (!q.length) return undefined; FXREC.q[k] = []; return q; }
const fxN = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
const fxCol = c => c && typeof c === 'object' && c.getHex ? c.getHex() : c;
const fxO = o => { if (!o || typeof o !== 'object') return undefined; const r = {}; for (const k in o) { const v = o[k]; if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') r[k] = fxN(v); } return r; };
function fxCtx(fn) { return function (...a) { FXREC.depth++; try { return fn.apply(this, a); } finally { FXREC.depth--; } }; }
castSkillEffect = wrap(castSkillEffect, function (orig, p, ...a) { if (p !== G.player) return orig(p, ...a); FXREC.depth++; try { return orig(p, ...a); } finally { FXREC.depth--; } });
startCast = wrap(startCast, function (orig, p, ...a) { if (p !== G.player) return orig(p, ...a); FXREC.depth++; try { return orig(p, ...a); } finally { FXREC.depth--; } });
playerMeleeHit = wrap(playerMeleeHit, function (orig, ...a) { FXREC.depth++; try { return orig(...a); } finally { FXREC.depth--; } });
later = wrap(later, function (orig, sec, fn) { return orig(sec, FXREC.depth > 0 ? fxCtx(fn) : fn); });
FX.blood = wrap(FX.blood, function (orig, ...a) { FXREC.skip++; try { return orig.apply(this, a); } finally { FXREC.skip--; } });
FX.bone = wrap(FX.bone, function (orig, ...a) { FXREC.skip++; try { return orig.apply(this, a); } finally { FXREC.skip--; } });
FX.burst = wrap(FX.burst, function (orig, x, y, z, color, n, spd, o) { if (fxOn()) fxPush(['b', fxN(x), fxN(y), fxN(z), fxCol(color), Math.min(200, n | 0), fxN(spd), fxO(o)]); return orig.call(this, x, y, z, color, n, spd, o); });
FX.ring = wrap(FX.ring, function (orig, x, z, color, r, dur, o) { if (fxOn()) fxPush(['r', fxN(x), fxN(z), fxCol(color), fxN(r), fxN(dur), fxO(o)]); return orig.call(this, x, z, color, r, dur, o); });
FX.bolt = wrap(FX.bolt, function (orig, x1, y1, z1, x2, y2, z2, color) { if (fxOn()) fxPush(['l', fxN(x1), fxN(y1), fxN(z1), fxN(x2), fxN(y2), fxN(z2), fxCol(color)]); return orig.call(this, x1, y1, z1, x2, y2, z2, color); });
FX.beam = wrap(FX.beam, function (orig, x, z, color) { if (fxOn()) fxPush(['m', fxN(x), fxN(z), fxCol(color)]); return orig.call(this, x, z, color); });
FX.decal = wrap(FX.decal, function (orig, x, z, kind) { if (fxOn()) fxPush(['d', fxN(x), fxN(z), kind]); return orig.call(this, x, z, kind); });
FX.telegraph = wrap(FX.telegraph, function (orig, x, z, r, dur, color, cb) { if (fxOn()) fxPush(['t', fxN(x), fxN(z), fxN(r), fxN(dur), fxCol(color)]); return orig.call(this, x, z, r, dur, color, cb); });
AudioSys.play = wrap(AudioSys.play, function (orig, name, vol, x, z) { if (fxOn() && !/^(phurt|vhurt|vdie|error|click|gold|pickup|drop|level|quest)/.test(name)) { const p = G.player; fxPush(['s', name, fxN(vol ?? 1), fxN(x ?? p.x), fxN(z ?? p.z)]); } return orig.call(this, name, vol, x, z); });
spawnProjectile = wrap(spawnProjectile, function (orig, o) { const r = orig(o); if (fxOn() && o && o.team === 'p') { const c = {}; for (const k of ['kind', 'x', 'y', 'z', 'dx', 'dz', 'speed', 'life', 'explode', 'scale', 'col', 'color', 'size']) if (typeof o[k] === 'number' || typeof o[k] === 'string') c[k] = fxN(o[k]); fxPush(['p', c]); } return r; });

// ---- replay (visual only) ----
const VISP = [];
function fxReplay(list) {
  if (!list || !list.length || !G.zone || inTitle) return; FXREC.replaying = true;
  try { for (const e of list.slice(0, 200)) { try {
    switch (e[0]) {
      case 'b': FX.burst(e[1], e[2], e[3], e[4], e[5], e[6], e[7] || {}); break;
      case 'r': FX.ring(e[1], e[2], e[3], e[4], e[5], e[6] || {}); break;
      case 'l': FX.bolt(e[1], e[2], e[3], e[4], e[5], e[6], e[7]); break;
      case 'm': FX.beam(e[1], e[2], e[3]); break;
      case 'd': FX.decal(e[1], e[2], e[3]); break;
      case 't': FX.telegraph(e[1], e[2], e[3], e[4], e[5], () => { }); break;
      case 's': AudioSys.play(e[1], (e[2] || 1) * 0.7, e[3], e[4]); break;
      case 'p': { const n = G.projectiles.length; const P = spawnProjectile({ ...e[1], team: 'v', owner: null, pkt: {} }); const i = G.projectiles.indexOf(P); if (i >= 0) G.projectiles.splice(i, 1); else if (G.projectiles.length > n) G.projectiles.pop(); if (P) { P.vis = true; VISP.push(P); } break; }
    } } catch (err) { } } } finally { FXREC.replaying = false; }
}
function visProjTick(dt) {
  for (let i = VISP.length - 1; i >= 0; i--) { const P = VISP[i]; P.t += dt; const s = P.speed * dt; P.x += P.dx * s; P.z += P.dz * s; if (P.mesh) P.mesh.position.set(P.x, P.y, P.z);
    if (P.trail && Math.random() < 0.8) FX.add.emit(P.x + rnd(-.1, .1), P.y + rnd(-.1, .1), P.z + rnd(-.1, .1), rnd(-.3, .3), rnd(0, .6), rnd(-.3, .3), P.trail, P.kind === 'fireball' ? 0.55 : 0.3, 0.35);
    if (P.t > P.life || !walkW(P.x, P.z)) { if (P.explode) { FX.burst(P.x, 1, P.z, 0xff7a20, 60, 7, { size: 0.5, life: 0.7 }); FX.ring(P.x, P.z, 0xff6a20, P.explode, 0.35); AudioSys.play('boom', 0.6, P.x, P.z); } if (P.mesh) scene.remove(P.mesh); VISP.splice(i, 1); } }
}
simStep = wrap(simStep, function (orig, dt) { orig(dt); if (VISP.length) visProjTick(dt); });
changeZone = wrap(changeZone, function (orig, ...a) { for (const P of VISP) if (P.mesh) scene.remove(P.mesh); VISP.length = 0; return orig(...a); });
function netPartyNames() { const s = new Set(); if (!NET.on()) return s; if (NET.host()) for (const P of NET.peers.values()) s.add(P.name + '|' + P.cls); else { for (const g of NET.ghosts.values()) s.add(g.name + '|' + g.cls); s.add(G.player.name + '|' + G.player.cls); } return s; }
window.__FXR = { FXREC, fxReplay, VISP };
window.__DATA = { ZONES, MONSTERS, QUESTS, SETS };
