// ---- v95: skill mastery, stash search, new elite affixes, daily rift, class leaderboard, harder uber bosses
const MORE = {}; const mtr = s => { try { return LANGX.tr(s); } catch (e) { return s; } };
// 1. Skill mastery: every point in a skill adds more damage than the last, so a skill you invest in stays strong on high Torment.
//    Level 1 x1, level 10 x1.43, level 20 x2.29 (only the hero's own spells and attacks, not minions).
MORE.mastery = L => L > 1 ? 1 + 0.03 * (L - 1) + 0.002 * (L - 1) * (L - 1) : 1;
MORE.cur = null;
castSkillEffect = wrap(castSkillEffect, function (orig, p, id, ...a) { const was = MORE.cur; if (p === G.player) MORE.cur = id; try { return orig(p, id, ...a); } finally { MORE.cur = was; } });
MORE.scale = (pkt, k) => { const o = { ...pkt, _skk: 1 }; for (const f of ['phys', 'fire', 'cold', 'light', 'magic', 'pois']) if (o[f]) o[f] *= k; return o; };
spawnProjectile = wrap(spawnProjectile, function (orig, o, ...a) {
  try { const p = G.player; if (o && o.owner === p && MORE.cur && o.pkt && !o.pkt._skk) { const k = MORE.mastery(skillLvl(p, MORE.cur)); if (k > 1) o = { ...o, pkt: MORE.scale(o.pkt, k) }; } } catch (e) { }
  return orig(o, ...a);
});
damageMonster = wrap(damageMonster, function (orig, m, pkt, src, ...a) {
  try { const p = G.player; if (src === p && pkt && !pkt._skk && MORE.cur && MORE.cur !== 'attack') { const k = MORE.mastery(skillLvl(p, MORE.cur)); if (k > 1) pkt = MORE.scale(pkt, k); } } catch (e) { }
  return orig(m, pkt, src, ...a);
});
// skill tooltip line
skillTipHTML = wrap(skillTipHTML, function (orig, id, ...a) { let h = orig(id, ...a); try { const p = G.player, S = SKILLS[id]; if (p && S && S.type === 'active' && id !== 'attack' && p.skills[id]) h += `<div style="color:#ffb060;margin-top:4px">${mtr('Mastery')}: +${Math.round((MORE.mastery(skillLvl(p, id)) - 1) * 100)}% ${mtr('damage')}</div>`; } catch (e) { } return h; });

// 2. Stash and bag search: type a word, everything that does not match fades.
MORE.q = ''; MORE.match = (it, q) => { if (!q) return true; q = q.toLowerCase(); let t = ''; try { t = (itemName(it) + ' ' + it.rarity + ' ' + mtr(it.rarity) + ' ' + (BASES[it.base].slot || '') + ' ' + mtr(itemName(it))).toLowerCase(); } catch (e) { } return t.includes(q); };
MORE.applyQ = el => { const p = G.player; if (!el) return; el.querySelectorAll('.grid').forEach(g => { const kind = g.dataset.grid, grid = kind === 'stash' ? p.stash : kind === 'inv' ? p.inv : null; if (!grid) return; g.querySelectorAll('.it').forEach(d => { const e = grid.items[+d.dataset.i]; d.classList.toggle('qdim', !!(e && MORE.q && !MORE.match(e.it, MORE.q))); }); }); };
MORE.searchBox = el => { if (!el || el.querySelector('.qsearch')) return; const g = el.querySelector('.grid'); if (!g) return; const i = document.createElement('input'); i.className = 'qsearch'; i.placeholder = mtr('Search items…'); i.value = MORE.q; i.setAttribute('autocomplete', 'off');
  i.addEventListener('input', () => { MORE.q = i.value.trim(); MORE.applyQ($('#pStash')); MORE.applyQ($('#pInv')); }); for (const t of ['mousedown', 'touchstart', 'keydown', 'click']) i.addEventListener(t, e => e.stopPropagation(), { passive: true }); g.parentNode.insertBefore(i, g); };
UI.renderStash = wrap(UI.renderStash, function (orig, ...a) { const ae = document.activeElement; const r = orig.apply(this, a); try { const el = $('#pStash'); MORE.searchBox(el); MORE.applyQ(el); MORE.applyQ($('#pInv')); if (ae && ae.classList && ae.classList.contains('qsearch')) { const n = el.querySelector('.qsearch'); n && n.focus(); } } catch (e) { } return r; });
UI.renderInv = wrap(UI.renderInv, function (orig, ...a) { const r = orig.apply(this, a); try { MORE.applyQ($('#pInv')); } catch (e) { } return r; });
UI.close = wrap(UI.close, function (orig, k, ...a) { if (k === 'stash') { MORE.q = ''; } return orig.call(this, k, ...a); });

// 3. Three new elite affixes
Object.assign(CHAMP_MODS, {
  gravewell: { name: 'Gravewell', desc: 'drags you towards it' },
  mirrorhide: { name: 'Mirrorhide', desc: 'turns part of your blows back at you' },
  shadebrand: { name: 'Shadebrand', desc: 'brands the ground under your feet' },
});
for (const k of ['gravewell', 'shadebrand']) if (!EMODS.includes(k)) EMODS.push(k);
eliteTick = wrap(eliteTick, function (orig, m, dt) {
  const r = orig(m, dt);
  try { const p = G.player; if (m.dead || m.ally || m.state === 'idle' || p.dead || (m.status.stun || 0) > 0) return r; const d = Math.hypot(p.x - m.x, p.z - m.z), zone = G.zone;
    for (const md of m.mods) { if (md !== 'gravewell' && md !== 'shadebrand') continue; const k = '__' + md; m[k] = (m[k] ?? rnd(2, 4)) - dt; if (m[k] > 0) continue;
      if (md === 'gravewell') { if (d < 3 || d > 11) { m[k] = 0.5; continue; } m[k] = rnd(6, 8); FX.ring(m.x, m.z, 0x6a3aff, 3, 0.6); FX.add.emit(m.x, 1.2, m.z, 0, 0, 0, 0x8a5aff, 1.2, 0.5);
        later(0.7, () => { if (G.zone !== zone || m.dead || p.dead) return; const dd = Math.hypot(p.x - m.x, p.z - m.z) || 1; if (dd > 12) return; const pull = Math.min(dd - 1.6, 4.5), dx = (m.x - p.x) / dd, dz = (m.z - p.z) / dd; for (let i = 0; i < 9; i++) moveCircle(p, dx * pull / 9, dz * pull / 9); FX.burst(p.x, 1, p.z, 0x8a5aff, 20, 3, { size: 0.3 }); AudioSys.play('tele', 0.5, p.x, p.z); p.cmd = null; }); }
      else { if (d > 12) { m[k] = 0.6; continue; } m[k] = rnd(5, 7); const x = p.x, z = p.z, dmg = Math.round(irnd(m.dmg[0], m.dmg[1]) * 0.9) + m.lvl;
        FX.telegraph(x, z, 2.2, 1.3, 0x7a2aaa, () => { if (G.zone !== zone || m.dead) return; FX.burst(x, 0.4, z, 0xb070ff, 60, 6, { size: 0.45 }); FX.ring(x, z, 0x7a2aaa, 2.2, 0.4); AudioSys.play('hex', 0.6, x, z); if (Math.hypot(p.x - x, p.z - z) < 2.2) damagePlayer({ magic: dmg }, m); }); } }
  } catch (e) { }
  return r;
});
damageMonster = wrap(damageMonster, function (orig, m, pkt, src, ...a) {
  const r = orig(m, pkt, src, ...a);
  try { const p = G.player; if (r > 0 && src === p && m.mods && m.mods.includes('mirrorhide') && !p.dead && (!m._mhT || G.time - m._mhT > 0.5)) { m._mhT = G.time; const v = Math.max(1, Math.round(Math.min(r * 0.1, p.S.maxLife * 0.04))); damagePlayer({ magic: v }, null); FX.burst(p.x, 1.4, p.z, 0xcfe8ff, 8, 2, { size: 0.25 }); } } catch (e) { }
  return r;
});

// 4. Daily rift: new rules every day, a set or unique item, a Rift Key and gold.
const dayId = () => Math.floor(Date.now() / 86400000);
MORE.daily = p => { const d = dayId(), r = weekRng(d * 7919 + 13), mk = Object.keys(RIFT_MODS), mods = []; while (mods.length < 2) { const k = mk[Math.floor(r() * mk.length)]; if (!mods.includes(k)) mods.push(k); } const th = Object.keys(RIFT_THEMES); return { d, mods, theme: th[Math.floor(r() * th.length)], tier: clamp((p.riftMax || 1) + Math.floor(r() * 2), 1, 30) }; };
MORE.dailyDone = p => (p.quests['daily#'] || 0) === dayId();
MORE.startDaily = () => { const p = G.player, S = MORE.daily(p); UI.close && UI.close('way'); startRift(S.tier, { mods: S.mods, theme: S.theme }); if (G.rift) { G.rift.daily = S.d; ZONES.rift.sub = mtr('Daily rift') + ' · ' + ZONES.rift.sub; } };
killMonster = wrap(killMonster, function (orig, m, src) {
  const was = !m.dead; const r = orig(m, src);
  try { const p = G.player; if (was && m.tag === 'guardian' && G.rift && G.rift.daily === dayId() && !MORE.dailyDone(p)) { p.quests['daily#'] = dayId(); p.quests['dailyN#'] = (p.quests['dailyN#'] || 0) + 1; const lvl = Math.max(m.lvl, p.level), zone = G.zone;
      [genGear(lvl + 1, 300, chance(0.5) ? 'set' : 'unique'), genGear(lvl + 1, 250, 'rare')].forEach((it, i) => later(0.5 + i * 0.15, () => { if (G.zone === zone && it) spawnLoot(it, m.x, m.z, 0, 2.5); }));
      spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(60, 100)), 2.5); p.riftKeys = (p.riftKeys || 0) + 1; later(1.2, () => toast(mtr('Daily rift complete! +1 Rift Key and a reward. A new one opens tomorrow.'), '#d070ff')); AudioSys.play('quest'); saveGame(); } } catch (e) { console.warn('daily', e); }
  return r;
});
UI.renderRift = wrap(UI.renderRift, function (orig, ...a) {
  orig.apply(this, a); try { const p = G.player, el = $('#pWay'); if (!el) return; const S = MORE.daily(p), done = MORE.dailyDone(p), Tm = RIFT_THEMES[S.theme], left = 24 - ((Date.now() / 3600000) % 24);
    const box = document.createElement('div'); box.className = 'egbox'; box.innerHTML = `<h3>${mtr('Daily rift')}</h3><div class="egsub">Tier ${S.tier}${Tm ? ' · ' + esc(Tm.name) : ''} · ${S.mods.map(k => RIFT_MODS[k].name).join(', ')}</div><div class="egsub">${mtr('Seal it for a set or unique item, a rare, gold and 1 Rift Key. No key needed.')} ${mtr('Resets in')} ${Math.floor(left)}h ${Math.floor((left % 1) * 60)}m.</div><button class="btn" id="bDaily"${done ? ' disabled' : ''}>${done ? mtr('Completed today ✓') : mtr('Enter the daily rift')}</button>`;
    const wk = el.querySelector('.egbox'); if (wk) el.insertBefore(box, wk); else el.appendChild(box); const b = box.querySelector('#bDaily'); if (b && !done) b.onclick = () => { this.close('way'); MORE.startDaily(); };
    if (typeof fitPanel === 'function') try { fitPanel(el); } catch (e) { } } catch (e) { console.warn('daily ui', e); }
});

// 5. Leaderboard by class
LADDER.render = wrap(LADDER.render, function (orig, ...a) { orig.apply(this, a); try { const el = $('#pLadder'); if (!el || el.hidden) return; const head = el.querySelector('.lhead'); if (!head || el.querySelector('.lcls')) return;
  const bar = document.createElement('div'); bar.className = 'lcls'; const list = [['', mtr('All')], ...Object.keys(CLASSES).map(k => [CLASSES[k].name, CLASSES[k].name])];
  bar.innerHTML = list.map(([v, n]) => `<button class="btn${(this.cls || '') === v ? ' on' : ''}" data-c="${esc(v)}">${esc(n)}</button>`).join(''); head.after(bar);
  bar.querySelectorAll('button').forEach(b => b.onclick = () => { this.cls = b.dataset.c || ''; AudioSys.play('click'); this.render(); }); } catch (e) { } });

// 6. Uber bosses: three phases (at 70% and 35% they call guards, turn aside harm for 3 seconds and fight faster) and a guaranteed Ancient.
updateMonster = wrap(updateMonster, function (orig, m, dt) {
  const r = orig(m, dt);
  try { if (m.uber && !m.dead && G.zone) { const hp = m.life / m.maxLife, ph = m._uph || 1;
      if ((ph === 1 && hp < 0.7) || (ph === 2 && hp < 0.35)) { m._uph = ph + 1; m.immune = true; later(3, () => { m.immune = false; }); m.spd *= 1.15; m.dmg = m.dmg.map(v => Math.round(v * 1.15)); const U = UBERS[m.uber], zone = G.zone;
        FX.ring(m.x, m.z, U.col, 7, 1); FX.burst(m.x, 2, m.z, U.col, 120, 6, { size: 0.5 }); AudioSys.play('roar'); G.shake = 0.5; toast(`${U.short}: ${mtr(ph === 1 ? 'the second phase begins!' : 'the final phase begins!')}`, '#ff6a3a');
        const kinds = (RIFT_THEMES[G.rift && G.rift.theme] || {}).kinds || ['gravebound', 'wraith', 'hexer']; for (let i = 0; i < 3 + ph; i++) { const a = i / (3 + ph) * TAU, X = m.x + Math.cos(a) * 4, Z = m.z + Math.sin(a) * 4; if (!circleFree(X, Z, 0.5)) continue; const g = spawnMonster(zone, pick(kinds), X, Z, m.lvl - 2, { champ: true, mods: [pick(Object.keys(CHAMP_MODS))] }); g.state = 'chase'; g.aggro = 40; } } } } catch (e) { }
  return r;
});
killMonster = wrap(killMonster, function (orig, m, src) { const was = !m.dead; const r = orig(m, src); try { if (was && m.uber) { const it = makeEndgameUnique(m.lvl, 0.3); if (it && !it.tier) applyTier(it, chance(0.15) ? 'primal' : 'ancient'); const zone = G.zone; later(1.4, () => { if (G.zone === zone && it) spawnLoot(it, m.x, m.z, 0, 2.5); }); } } catch (e) { } return r; });

{ const st = document.createElement('style'); st.textContent = `.it.qdim{opacity:.18;filter:grayscale(1)}.qsearch{display:block;width:100%;margin:0 0 6px;padding:6px 8px;background:#0d0a07;border:1px solid #5a4630;color:var(--ink);font:15px 'Alegreya Sans',sans-serif;border-radius:4px}
.lcls{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0 6px}.lcls .btn{padding:4px 8px;font-size:12px}.lcls .btn.on{border-color:var(--gold);color:var(--gold)}`; document.head.appendChild(st); }
try { for (const [a, b] of [['Mastery', 'Măiestrie'], ['damage', 'damage'], ['Search items…', 'Caută iteme…'], ['Daily rift', 'Rift zilnic'], ['Seal it for a set or unique item, a rare, gold and 1 Rift Key. No key needed.', 'Închide-l pentru un item de set sau unic, un rar, aur și o cheie de rift. Nu trebuie cheie.'], ['Resets in', 'Se resetează în'], ['Completed today ✓', 'Terminat azi ✓'], ['Enter the daily rift', 'Intră în riftul zilnic'], ['Daily rift complete! +1 Rift Key and a reward. A new one opens tomorrow.', 'Riftul zilnic e gata! +1 cheie de rift și o recompensă. Mâine se deschide altul.'], ['All', 'Toți'], ['the second phase begins!', 'începe faza a doua!'], ['the final phase begins!', 'începe faza finală!']]) LANGX.map.set(a, b); } catch (e) { }
window.__MORE = MORE;
