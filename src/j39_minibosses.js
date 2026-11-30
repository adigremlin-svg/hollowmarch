// ===================== v38: a named mini-boss in every zone =====================
// Each wild zone and dungeon gets one named foe with two elite affixes and an escort, announced when you come near.
// Guaranteed loot; the first kill of each one is recorded in the quest log tally (p.quests['mini#'+id]).
const MINIBOSS = {
  wild: { name: 'Old Ruthe, Mother of the Mire', kind: 'bogcrone', mods: ['bloodbound', 'cinderthrower'], col: 0x9acc30 },
  oss1: { name: 'Brother Calloway, Keeper of Bones', kind: 'cryptwarden', mods: ['warded', 'thornwarded'], col: 0xffb030 },
  oss2: { name: 'The Bell-Ringer of Saint Imrel', kind: 'wraith', mods: ['frostcaller', 'veilstep'], col: 0x9ad8ff },
  barrens: { name: 'Saltjaw, the Dune Tyrant', kind: 'brinelurker', mods: ['brutish', 'bloodbound'], col: 0xe8dcc0 },
  glass1: { name: 'Ilse of the Thousand Panes', kind: 'prismshade', mods: ['veilstep', 'frostcaller'], col: 0xbfefff },
  glass2: { name: 'The Choirmaster', kind: 'glassling', mods: ['warded', 'stormwrought'], col: 0x9ad8ff },
  weald: { name: 'Elderhorn, the Stone Stag', kind: 'briarstag', mods: ['thornwarded', 'swift'], col: 0xaaff44 },
  cloister1: { name: 'Abbot Morrow the Unquiet', kind: 'hollowmonk', mods: ['veilstep', 'rimebound'], col: 0x9affd0 },
  cloister2: { name: 'The Root-King', kind: 'rootcaller', mods: ['warded', 'cinderthrower'], col: 0xaaff44 },
};
generateZone = wrap(generateZone, function (orig, id) {
  const z = orig(id);
  try { const M = MINIBOSS[id]; if (M && z.spec && z.spec.packs && z.spec.packs.length > 4) {
    const cand = z.spec.packs.filter(P => !P.boss && !P.mini && Object.keys(P).every(k => ['kind', 'x', 'z', 'lvl', 'n', 'hexer', 'champ', 'unique'].includes(k)));
    if (cand.length) { const start = z.spec.packs[0]; const P = cand.sort((a, b) => Math.hypot(b.x - start.x, b.z - start.z) - Math.hypot(a.x - start.x, a.z - start.z))[Math.floor(Math.random() * Math.min(4, cand.length))];
      z.spec.packs.push({ mini: id, kind: M.kind, x: P.x + 1, z: P.z + 1, lvl: P.lvl + 2 }); } } } catch (e) { console.warn('miniboss', e); }
  return z;
});
spawnPack = wrap(spawnPack, function (orig, z, P) {
  if (!P.mini) return orig(z, P); const M = MINIBOSS[P.mini]; if (!M) return;
  const dl = (DIFFS[G.player.difficulty || 0] || DIFFS[0]).lvl, lvl = P.lvl + dl;
  const m = spawnMonster(z, M.kind, P.x, P.z, lvl, { name: M.name, unique: true, mods: [...M.mods], tag: 'mini' });
  m.mini = P.mini; m.life = m.maxLife = Math.round(m.maxLife * 2.5); m.xp = Math.round(m.xp * 3); m.rig.root.scale.multiplyScalar(1.35); m.rad *= 1.25;
  try { const s = glowSprite(M.col, 2.2, m.rig.root, 0); s.position.y = 0.15; s.material.opacity = 0.35; } catch (e) { }
});
let miniCheckT = 0;
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt);
  try { miniCheckT -= dt; if (miniCheckT <= 0 && G.zone && G.player) { miniCheckT = 0.5; const p = G.player; for (const m of G.zone.monsters) { if (!m.mini || m.dead || m.announced) continue; if (Math.hypot(m.x - p.x, m.z - p.z) < 16) { m.announced = true; m.state = 'chase'; m.aggro = Math.max(m.aggro || 0, 30); toast(`${m.name} stirs!`, '#ff9a3a'); AudioSys.play('roar', 0.7, m.x, m.z); FX.ring(m.x, m.z, MINIBOSS[m.mini].col, 4, 0.8); } } } } catch (e) { }
  return r; });
killMonster = wrap(killMonster, function (orig, m, src) {
  const was = !m.dead; const r = orig(m, src);
  try { if (was && m.mini) { const p = G.player, k = 'mini#' + m.mini, first = !p.quests[k]; p.quests[k] = (p.quests[k] || 0) + 1; const zone = G.zone, lvl = m.lvl;
    const list = [genGear(lvl + 2, 250, chance(0.4) ? 'unique' : 'rare'), genGear(lvl + 2, 250, 'rare'), genGear(lvl + 1, 200), makeRune(pick(['vyrn', 'quel', 'morr', 'skarn']))]; if (first) list.push(genGear(lvl + 2, 300, 'unique'));
    list.forEach((it, i) => later(0.3 + i * 0.12, () => { if (G.zone === zone) spawnLoot(it, m.x, m.z, 0, 2); })); for (let i = 0; i < 3; i++) spawnLoot(null, m.x, m.z, Math.round(lvl * irnd(30, 60)), 2);
    const n = Object.keys(MINIBOSS).filter(id => p.quests['mini#' + id]).length; toast(`${m.name} is slain!${first ? ` (${n} of ${Object.keys(MINIBOSS).length} named foes)` : ''}`, '#ff9a3a'); AudioSys.play('quest', 0.7);
    if (first && n === Object.keys(MINIBOSS).length) { p.statPts += 5; p.skillPts += 1; later(1.5, () => toast('Every named foe of the march is dead: +5 attribute points and +1 skill point.', '#c9a463')); }
    saveGame(); } } catch (e) { console.warn('mini kill', e); }
  return r;
});
// quest log tally
UI.renderQuest = wrap(UI.renderQuest, function (orig) { orig.call(this); try { const el = $('#pQuest'), p = G.player; if (!el || !p) return; const ids = Object.keys(MINIBOSS);
  el.insertAdjacentHTML('beforeend', `<h2 style="margin-top:12px;font-size:15px">Named foes (${ids.filter(id => p.quests['mini#' + id]).length}/${ids.length})</h2><div style="font-size:12px;line-height:1.6">${ids.map(id => `<div style="color:${p.quests['mini#' + id] ? '#c9a463' : 'var(--dim)'}">${p.quests['mini#' + id] ? '✓' : '○'} ${esc(MINIBOSS[id].name)} <span style="color:var(--dim)">· ${esc(ZONES[id].name)}${ZONES[id].sub && /depth|vault/i.test(ZONES[id].sub) ? ', ' + esc(ZONES[id].sub.toLowerCase()) : ''}</span></div>`).join('')}</div>`); } catch (e) { } });
window.__MB = MINIBOSS;
