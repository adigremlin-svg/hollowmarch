// ===================== v83: difficulty always on screen, Torment that applies at once, loot that follows difficulty =====================
// 1. A small badge (top left) always shows the difficulty and Torment, e.g. "Smouldering · T4".
// 2. Changing Torment rebuilds every map you had loaded, so the new strength applies right away (before, maps already
//    visited kept their old monsters until they were regenerated).
// 3. Drops from monsters, champions and bosses get better with difficulty and Torment: higher item level, more magic
//    find, stronger properties, a chance to upgrade rarity, and Ancient (and from T4, very rare Primal) uniques and set
//    items on every difficulty, not only on Blackfire.
const DLOOT = {
  drop: 0, lastT: null,
  lv() { const p = G.player; return { d: (p && p.difficulty) || 0, T: (p && p.torment) || 0 }; },
  badge() {
    let b = $('#diffBadge'); if (!b) { b = document.createElement('div'); b.id = 'diffBadge'; document.body.appendChild(b); }
    const { d, T } = this.lv(), D = DIFFS[d] || DIFFS[0], h = `${esc(D.name)}${T ? ` · <b>T${T}</b>` : ''}`; if (b._h !== h) { b._h = h; b.innerHTML = h; b.style.color = D.col || '#e6dcc6'; }
    const rb = $('#riftbar'); b.classList.toggle('low', !!(rb && !rb.hidden)); b.hidden = inTitle || !G.player;
  },
  watch() {
    const p = G.player; if (!p) return; const T = p.torment || 0; if (this.lastT === null) { this.lastT = T; return; } if (T === this.lastT) return; this.lastT = T;
    for (const k in G.zones) { if (G.zone && k === G.zone.id) continue; const z = G.zones[k]; if (z && z.group) scene.remove(z.group); delete G.zones[k]; }
    if (G.zone && !ZONES[G.zone.id].safe) for (const m of G.zone.monsters) if (!m.dead && !m.boss) { const k = (1 + 0.5 * T) / (1 + 0.5 * (m._T || 0)); m.life = Math.round(m.life * k); m.maxLife = Math.round(m.maxLife * k); m._T = T; }
  },
  k() { const { d, T } = this.lv(); return 1 + 0.08 * d + 0.03 * T; },
};
spawnMonster = wrap(spawnMonster, function (orig, ...a) { const m = orig(...a); try { if (m && G.player) m._T = G.player.torment || 0; } catch (e) { } return m; });
killMonster = wrap(killMonster, function (orig, ...a) { DLOOT.drop++; try { return orig(...a); } finally { DLOOT.drop--; } });
genGear = wrap(genGear, function (orig, ilvl, mf = 0, force) {
  if (!DLOOT.drop) return orig(ilvl, mf, force);
  const { d, T } = DLOOT.lv(); ilvl = ilvl + 2 * d + Math.floor(T / 2); mf = mf + 25 * d;
  // a chance to lift the rarity one step
  if (!force && chance(0.03 * T + 0.06 * d)) force = chance(0.08) ? 'unique' : 'rare';
  const it = orig(ilvl, mf, force);
  try { if (it && !it.tier && (it.rarity === 'magic' || it.rarity === 'rare')) { const k = DLOOT.k(); if (k > 1) for (const key in it.mods) { const v = it.mods[key]; if (typeof v === 'number' && key !== 'allSkills' && !key.startsWith('fx_') && v > 0) it.mods[key] = Math.max(v + (v >= 3 ? 1 : 0), Math.round(v * k)); } }
    if (it && !it.tier && (it.rarity === 'unique' || it.rarity === 'set') && !it.rw && !endgameOn() && (d || T)) { const primal = T >= 4 ? 0.002 * T + 0.002 * d : 0, ancient = 0.02 + 0.03 * d + 0.012 * T; if (chance(primal)) applyTier(it, 'primal'); else if (chance(ancient)) applyTier(it, 'ancient'); }
  } catch (e) { console.warn('dloot', e); }
  return it;
});
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { DLOOT.watch(); } catch (e) { } return r; });
UI.update = wrap(UI.update, function (orig, ...a) { const r = orig.apply(this, a); try { DLOOT.badge(); } catch (e) { } return r; });
{ const st = document.createElement('style'); st.textContent = `#diffBadge{position:fixed;left:calc(8px + env(safe-area-inset-left,0px));top:calc(8px + env(safe-area-inset-top,0px));z-index:5;background:rgba(10,7,5,.72);border:1px solid #5a4630;border-radius:4px;padding:2px 8px;font:600 12px 'Alegreya Sans',sans-serif;pointer-events:none;letter-spacing:.02em}#diffBadge b{color:#ff5a4a}#diffBadge.low{top:calc(52px + env(safe-area-inset-top,0px))}body.winopen #diffBadge{display:none}`; document.head.appendChild(st); }
window.__DLOOT = DLOOT;
