// ---- v88 safety net: one broken number must never freeze the world.
// Found by a long play test: a caster monster stepping back from a hero standing exactly on it divided by zero,
// its position became NaN, every sound it made then threw an error, and that error stopped the update of every
// monster after it, every frame. Monsters stood still and nobody could hurt the hero any more.
const SAFE = { errs: 0, last: 0, fixed: 0 };
const fin = v => typeof v === 'number' && isFinite(v);
// 1. movement: a step that is not a number is not taken
moveCircle = wrap(moveCircle, function (orig, e, dx, dy) { if (!fin(dx) || !fin(dy)) return false; return orig(e, dx, dy); });
// 2. sound: a bad volume or a bad position plays nothing instead of throwing
AudioSys.play = wrap(AudioSys.play, function (orig, name, vol, x, z, ...a) {
  if (vol !== undefined && !fin(vol)) return; if (x !== undefined && (!fin(x) || !fin(z))) return;
  try { return orig.call(this, name, vol, x, z, ...a); } catch (e) { SAFE.note(e); }
});
SAFE.note = function (e) { SAFE.errs++; const now = performance.now(); if (now - SAFE.last > 20000) { SAFE.last = now; console.warn('safety', e && e.message); } };
// 3. a monster that lost its position goes back home; a monster whose update throws is skipped this frame, the rest still act
SAFE.heal = function (m) {
  if (fin(m.x) && fin(m.z) && fin(m.life)) return;
  const h = m.home && fin(m.home[0]) && fin(m.home[1]) ? m.home : null, p = G.player;
  m.x = h ? h[0] : p.x + 3; m.z = h ? h[1] : p.z + 3; if (!fin(m.life)) m.life = m.maxLife || 1; m.busy = 0; m.onFire = null; m.dash = null; m.wp = null; SAFE.fixed++;
};
updateMonster = wrap(updateMonster, function (orig, m, dt) {
  try { if (!m.dead && !m.puppet) SAFE.heal(m); return orig(m, dt); } catch (e) { SAFE.note(e); try { m.busy = 0; m.onFire = null; } catch (e2) { } }
});
updateSummons = wrap(updateSummons, function (orig, dt) {
  try { for (const s of G.summons) if (!s.dead && (!fin(s.x) || !fin(s.z))) { s.x = G.player.x + 1; s.z = G.player.z + 1; SAFE.fixed++; } } catch (e) { }
  try { return orig(dt); } catch (e) { SAFE.note(e); }
});
updateProjectiles = wrap(updateProjectiles, function (orig, dt) {
  try { const L = G.projectiles; for (let i = L.length - 1; i >= 0; i--) { const P = L[i]; if (fin(P.x) && fin(P.z)) continue; if (P.mesh && P.mesh.parent) P.mesh.parent.remove(P.mesh); L.splice(i, 1); SAFE.fixed++; } } catch (e) { }
  try { return orig(dt); } catch (e) { SAFE.note(e); }
});
// 4. the hero: if the hero's own position ever breaks, put the hero back at the zone entrance
simStep = wrap(simStep, function (orig, dt) {
  const p = G.player; if (p && (!fin(p.x) || !fin(p.z))) { try { const z = G.zone, e = z && (z.entries && (z.entries.start || Object.values(z.entries)[0])); p.x = e ? e[0] : 0; p.z = e ? e[1] : 0; SAFE.fixed++; } catch (e) { } }
  return orig(dt);
});
window.__SAFE = SAFE;
// 5. v89: two kinds of ward shared one field. The Wardstone power stored a plain number, the bone and brine wards an object.
// The object code read the number as a ward that never ends and turned every hit into NaN, so the hero stopped losing life.
SAFE.normWard = function (p) { if (p && typeof p.ward === 'number') { p.ward = p.ward > 0 ? { hp: Math.round(p.ward), until: G.time + 30, col: 0xffe0a0 } : null; if (p.ward) p.wardMax = p.ward.hp; } };
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) {
  const p = G.player; try { SAFE.normWard(p); if (pkt) { let bad = false; for (const k in pkt) if (typeof pkt[k] === 'number' && !fin(pkt[k])) bad = true; if (bad) { pkt = { ...pkt }; for (const k in pkt) if (typeof pkt[k] === 'number' && !fin(pkt[k])) pkt[k] = 0; SAFE.fixed++; } } } catch (e) { }
  const l0 = p && p.life; const r = orig(pkt, src, ...a);
  try { if (p && !fin(p.life)) { p.life = fin(l0) ? l0 : p.S.maxLife; SAFE.fixed++; } } catch (e) { }
  return r;
});
simStep = wrap(simStep, function (orig, dt) {
  const p = G.player; try { if (p) { SAFE.normWard(p); if (!fin(p.life)) { p.life = p.S.maxLife; SAFE.fixed++; } if (!fin(p.mana)) { p.mana = p.S.maxMana; SAFE.fixed++; } if (p.roll && !(p.roll.t > 0 && p.roll.t < 1)) p.roll = null; } } catch (e) { }
  return orig(dt);
});
