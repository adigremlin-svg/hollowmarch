// ===================== v30: gameplay touches =====================
// Massacre: kill 8 or more foes in a rapid chain for bonus experience and gold, with a big banner.
// Potions you walk over go straight into free belt slots.
const STREAK = { n: 0, t: -9, xp: 0, gold: 0 };
killMonster = wrap(killMonster, function (orig, m, src) {
  const was = m && m.dead; const r = orig(m, src);
  if (m && !was && m.type === 'monster' && !m.thrall && G.player) { if (G.time - STREAK.t > 1.6) { STREAK.n = 0; STREAK.xp = 0; } STREAK.n++; STREAK.t = G.time; STREAK.xp += m.xp || 0; }
  return r;
});
function massacreBanner(n, xp, gold) {
  let el = $('#massacre'); if (!el) { el = document.createElement('div'); el.id = 'massacre'; document.body.appendChild(el); }
  el.innerHTML = `<b>${n >= 30 ? 'Annihilation' : n >= 18 ? 'Slaughter' : 'Massacre'}!</b><span>${n} kills · +${xp.toLocaleString()} experience · +${gold} gold</span>`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}
{ const st = document.createElement('style'); st.textContent = `#massacre{position:absolute;left:50%;top:22%;transform:translateX(-50%);pointer-events:none;text-align:center;z-index:30;opacity:0;font-family:Cinzel,serif}
#massacre b{display:block;font-size:clamp(26px,4vw,44px);color:#ffcf6a;text-shadow:0 0 18px rgba(255,120,20,.8),0 3px 0 #2a1608;letter-spacing:.06em}
#massacre span{display:block;font:600 15px "Alegreya Sans",sans-serif;color:#f0e2c0;text-shadow:0 2px 4px #000}
#massacre.show{animation:massacre 2.6s ease-out forwards}@keyframes massacre{0%{opacity:0;transform:translateX(-50%) scale(1.6)}10%{opacity:1;transform:translateX(-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(-20px)}}`; document.head.appendChild(st); }
simStep = wrap(simStep, function (orig, dt) {
  const r = orig(dt); const p = G.player; if (!p || p.dead) return r;
  if (STREAK.n && G.time - STREAK.t > 1.6) {
    if (STREAK.n >= 8) { const k = Math.min(0.6, 0.025 * STREAK.n), xp = Math.max(1, Math.round(STREAK.xp * k)), gold = Math.round(STREAK.n * (2 + p.level)); gainXP(xp); p.gold += gold; massacreBanner(STREAK.n, xp, gold); AudioSys.play('quest', 0.7); UI.dirty = true; }
    STREAK.n = 0; STREAK.xp = 0;
  }
  // walk over a potion: it slides into a free belt slot
  for (const L of G.zone.loot) { if (L.gold || !L.it || L.hidden || L.t < L.flight) continue; const B = BASES[L.it.base]; if (!B || B.slot !== 'potion') continue;
    if (Math.hypot(L.x - p.x, L.z - p.z) < 1.1 && addToBelt(L.it)) { AudioSys.play('pickup', 0.6); G.zone.group.remove(L.mesh); G.zone.loot = G.zone.loot.filter(x => x !== L); UI.dirty = true; break; } }
  return r;
});
