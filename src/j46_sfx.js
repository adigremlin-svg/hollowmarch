// ===================== v44: more recorded sounds (Flare game, CC-BY-SA 3.0) + exit game button =====================
// Every action that only had a synthesized sound now has a recorded one: swings, blocks, spells, portals, potions,
// chests, barrels, arrows, loot, plus monster pain, attack and death cries by family and hero hurt/death voices.
// It follows the "Recorded sound effects" toggle; anything not decoded falls back to the synthesized sound.
const FSX = {
  // game sound -> [flare files], gain, layer (keep the synthesized sound underneath)
  MAP: { swing: [['melee_attack'], 0.45], block: [['block', 'shield'], 0.6], fire: [['fireball', 'burn'], 0.55], boom: [['quake'], 0.8, true], slam: [['quake'], 0.9, true],
    frost: [['freeze'], 0.6], tele: [['teleport'], 0.6], zap: [['shock'], 0.5], spark: [['shock'], 0.3], hymn: [['heal'], 0.55], portal: [['timestop'], 0.55],
    potion: [['inventory_potion'], 0.7], pickup: [['inventory_cloth', 'inventory_leather', 'inventory_metal'], 0.55], gold: [['inventory_coins'], 0.55],
    rune: [['inventory_gem'], 0.7], chest: [['door_open'], 0.7], barrel: [['inventory_wood'], 0.7], bone: [['skeleton_hit'], 0.45], raise: [['zombie_phys'], 0.5, true],
    arrow: [['shoot'], 0.5], roar: [['minotaur_hit', 'minotaur_phys'], 0.8, true], level: [['level_up'], 0.6], book: [['inventory_book', 'inventory_page'], 0.6],
    vhurt_m: [['male_hit'], 0.5], vhurt_f: [['female_hit'], 0.5], vdie_m: [['male_die'], 0.7], vdie_f: [['female_die'], 0.7] },
  FAM: { skel: 'skeleton', zomb: 'zombie', beast: 'wyvern', small: 'antlion', big: 'minotaur', demon: 'goblin' },
  fam(m) { const k = m.kind || '', T = (typeof MONSTERS !== 'undefined' && MONSTERS[k] && MONSTERS[k].type) || '';
    if (m.boss || T === 'Construct' || /husk|golem|magma|brute|king|sovereign|warden$/.test(k)) return 'big';
    if (/grave|wight|archer|crypt|thrall|bone|skel/.test(k)) return 'skel';
    if (T === 'Beast') return /scuttl|hog|rat|beetle|spider|crab/.test(k) ? 'small' : 'beast';
    if (T === 'Demon') return 'demon'; return 'zomb'; },
  female(p) { return p && /emberwitch|tidecaller/.test(p.cls); },
  ok(n) { return AudioSys.recOn && AudioSys.builtin[n]; }
};
AudioSys.decodeBuiltins = wrap(AudioSys.decodeBuiltins, async function (orig) {
  await orig.call(this); if (this._fsx || !this.ctx) return; this._fsx = true; const raw = {};
  await Promise.all(Object.entries(FLARE_SFX).map(async ([k, s]) => { try { raw[k] = await this.ctx.decodeAudioData(b64buf(s)); } catch (e) { } }));
  const add = (name, files, gain, layer) => { const bufs = files.map(f => raw[f]).filter(Boolean); if (!bufs.length) return; const B = this.builtin[name];
    if (B) B.bufs.push(...bufs); else this.builtin[name] = { bufs, gain, layer: !!layer }; };
  for (const [n, [files, g, l]] of Object.entries(FSX.MAP)) add(n, files, g, l);
  for (const [fam, f] of Object.entries(FSX.FAM)) { add('m_' + fam + '_die', [f + '_die'], 0.6); add('m_' + fam + '_hit', [f + '_hit'], 0.45); add('m_' + fam + '_atk', [f + '_phys'], 0.45); }
  this._fsxDone = true;
});
AudioSys.play = wrap(AudioSys.play, function (orig, name, vol, x, z) {
  if (name === 'mdie' && this._mon) { const n = 'm_' + FSX.fam(this._mon) + '_die'; if (FSX.ok(n)) name = n; }
  if (name === 'phurt' && G.player && Math.random() < 0.45) { const v = FSX.female(G.player) ? 'vhurt_f' : 'vhurt_m'; if (FSX.ok(v)) orig.call(this, v, 0.8); }
  return orig.call(this, name, vol, x, z);
});
killMonster = wrap(killMonster, function (orig, m, ...a) { AudioSys._mon = m; try { return orig(m, ...a); } finally { AudioSys._mon = null; } });
damageMonster = wrap(damageMonster, function (orig, m, ...a) { const r = orig(m, ...a);
  try { if (r > 0 && !m.dead && G.time > (m._sndT || 0) && Math.random() < 0.35) { m._sndT = G.time + 1.1; const n = 'm_' + FSX.fam(m) + '_hit'; if (FSX.ok(n)) AudioSys.play(n, m.boss ? 1 : 0.7, m.x, m.z); } } catch (e) { }
  return r; });
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) {
  try { if (src && src.kind && src.team !== 'p' && !src.dead && src.life !== undefined && G.time > (src._atkT || 0) && Math.random() < 0.4) { src._atkT = G.time + 1.6; const n = 'm_' + FSX.fam(src) + '_atk'; if (FSX.ok(n)) AudioSys.play(n, 0.7, src.x, src.z); } } catch (e) { }
  return orig(pkt, src, ...a); });
playerDie = wrap(playerDie, function (orig, ...a) { const p = G.player, was = p && p.dead; const r = orig(...a); if (p && !was && p.dead) { const v = FSX.female(p) ? 'vdie_f' : 'vdie_m'; if (FSX.ok(v)) AudioSys.play(v, 1); } return r; });

// ---- Exit game: saves, then closes the installed app (Android / Windows). In a browser tab it shows a "you can close this" screen.
function exitGame() {
  try { if (G.player && G.zone) saveGame(); } catch (e) { }
  try { AudioSys.ctx && AudioSys.ctx.suspend(); } catch (e) { }
  try { window.close(); } catch (e) { }
  setTimeout(() => { // still open: the browser refused (normal tab) or Android kept the window
    if (document.getElementById('exitScr')) return; const d = document.createElement('div'); d.id = 'exitScr';
    d.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#0b0907;color:#e8dcc0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font:18px Grenze,Georgia,serif;text-align:center;padding:20px';
    d.innerHTML = `<div style="font-size:26px;color:#c9a463">${LANGX.tr('Game saved')}</div><div>${LANGX.tr('You can close the app now.')}</div><button class="btn" id="exitBack" style="min-height:52px;padding:0 26px;font-size:17px">${LANGX.tr('Back to the game')}</button>`;
    document.body.appendChild(d); $('#exitBack').onclick = () => { d.remove(); try { AudioSys.ctx && AudioSys.ctx.resume(); } catch (e) { } };
    try { if (navigator.app && navigator.app.exitApp) navigator.app.exitApp(); } catch (e) { }
  }, 350);
}
try { LANGX.map.set('Exit game', 'Ieși din joc'); LANGX.map.set('Game saved', 'Jocul a fost salvat'); LANGX.map.set('You can close the app now.', 'Poți închide aplicația acum.'); LANGX.map.set('Back to the game', 'Înapoi în joc'); } catch (e) { }
{ const st = document.createElement('style'); st.textContent = `#menu .macts{grid-template-columns:repeat(4,1fr)} #mExit{border-color:#7a2a1a;color:#ffb38a;background:linear-gradient(#3a120a,#1e0804)} .exitT{position:fixed;right:14px;bottom:14px;z-index:60;min-height:48px;padding:0 20px;font-size:16px;border-color:#7a2a1a;color:#ffb38a;background:linear-gradient(#3a120a,#1e0804)}`; document.head.appendChild(st); }
{ const q = $('#mQuit'); if (q && !$('#mExit')) { const b = document.createElement('button'); b.className = q.className; b.id = 'mExit'; b.textContent = 'Exit game'; b.onclick = exitGame; q.after(b); } }
buildMenuLayout = wrap(buildMenuLayout, function (orig, ...a) { const r = orig(...a); const q = $('#mQuit'), e = $('#mExit'); if (q && e && e.previousElementSibling !== q) q.after(e); return r; });
{ const t = $('#title'); if (t && !$('#tExit')) { const b = document.createElement('button'); b.className = 'btn exitT'; b.id = 'tExit'; b.textContent = 'Exit game'; b.onclick = exitGame; t.appendChild(b); } }
try { UI_ICONS['power-button'] = "<path fill=\"currentColor\" d=\"M228.576 26.213v207.32h54.848V26.214zm-28.518 45.744C108.44 96.58 41 180.215 41 279.605c0 118.74 96.258 215 215 215c118.74 0 215-96.26 215-215c0-99.39-67.44-183.025-159.057-207.647v50.47c64.6 22.994 110.85 84.684 110.85 157.177c0 92.117-74.676 166.794-166.793 166.794S89.206 371.721 89.206 279.604c0-72.494 46.25-134.183 110.852-157.178z\"/>"; const st = document.createElement('style'); st.textContent = `#mExit::before,#tExit::before{-webkit-mask-image:${iconMask('power-button')};mask-image:${iconMask('power-button')}}`; document.head.appendChild(st); } catch (e) { }
window.__FSX = { FSX, exitGame, AS: AudioSys };
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.cred3) { h.dataset.cred3 = 1; h.insertAdjacentHTML('beforeend', ' More sound effects (spells, weapons, monster cries, loot) also come from <b>Flare</b> (CC BY-SA 3.0).'); } });
