// ===================== v78: monster life bars in a fight, and quick selling on the phone =====================
// 1. A monster you hit (or that hits you) shows a small life bar over its head for a few seconds. The top bar
//    (name, level, affixes) now also follows the monster you last hit, so it works on a phone where nothing hovers.
// 2. Shop: "Tap to sell" mode (one tap on a pack item sells it; valuable items still ask) and a button that also
//    sells rare gear.
const MBAR = {
  on: (() => { try { return localStorage.getItem('hollowmarch_mbars') !== '0'; } catch (e) { return true; } })(),
  geo: null, mats: null, q: null, live: new Set(), SHOW: 6,
  init() {
    this.geo = new THREE.PlaneGeometry(1, 1); this.q = new THREE.Quaternion();
    const m = c => new THREE.MeshBasicMaterial({ color: c, depthTest: false, depthWrite: false, transparent: true, opacity: 0.92, fog: false });
    this.mats = { bg: m(0x120806), red: m(0xd8302a), champ: m(0x6a7cff), uniq: m(0xe0a040), lag: m(0xf0e0c0) };
  },
  make(m) {
    if (!this.geo) this.init();
    const root = m.mesh, sc = root.scale.y || 1; let top = 2;
    try { root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(root); if (isFinite(b.max.y) && b.max.y > 0.5 && b.max.y < 12) top = b.max.y; } catch (e) { }
    const g = new THREE.Group(); g.position.y = (top + 0.35) / sc; g.scale.setScalar(1 / sc);
    const w = m.boss ? 3.2 : m.unique || m.champ || m.wb ? 2.0 : Math.min(1.8, 1.3 + (m.rad || 0.45) * 0.4), h = m.boss ? 0.26 : m.unique || m.champ || m.wb ? 0.2 : 0.17;
    const bg = new THREE.Mesh(this.geo, this.mats.bg); bg.scale.set(w + 0.07, h + 0.06, 1); bg.renderOrder = 996;
    const lag = new THREE.Mesh(this.geo, this.mats.lag); lag.scale.set(w, h, 1); lag.position.z = 0.001; lag.renderOrder = 997;
    const fg = new THREE.Mesh(this.geo, m.unique || m.boss ? this.mats.uniq : m.champ ? this.mats.champ : this.mats.red); fg.scale.set(w, h, 1); fg.position.z = 0.002; fg.renderOrder = 998;
    g.add(bg, lag, fg); root.add(g); m.mbar = { g, fg, lag, w, k: 1, lk: 1 };
  },
  touch(m) { if (!this.on || !m || m.dead || !m.mesh || m.puppet) return; m.engT = G.time; this.live.add(m); },
  scanT: 0,
  // monsters that come for you (and bosses near you) show their bar even before the first blow
  scan() { const p = G.player, z = G.zone; if (!p || !z || !this.on) return; for (const m of z.monsters) { if (m.dead || m.puppet) continue; const d = Math.hypot(m.x - p.x, m.z - p.z); if ((m.boss && d < 24) || ((m.state === 'chase' || m.state === 'attack' || m.state === 'cast') && d < 14)) this.touch(m); } },
  tick(dt) {
    if ((this.scanT -= dt) <= 0) { this.scanT = 0.25; try { this.scan(); } catch (e) { } }
    if (!this.live.size) return; const cq = camera.quaternion;
    for (const m of this.live) {
      const B = m.mbar, gone = m.dead || !this.on || G.time - (m.engT || 0) > this.SHOW || !G.zone || !G.zone.monsters.includes(m);
      if (gone) { if (B) B.g.visible = false; this.live.delete(m); continue; }
      if (!B) this.make(m); const b = m.mbar; b.g.visible = true;
      m.mesh.getWorldQuaternion(this.q).invert().multiply(cq); b.g.quaternion.copy(this.q);
      const k = Math.max(0, Math.min(1, m.life / (m.maxLife || 1))); b.k = k; b.lk = Math.max(k, b.lk - dt * 0.8);
      b.fg.scale.x = Math.max(0.001, b.w * k); b.fg.position.x = -b.w * (1 - k) / 2;
      b.lag.scale.x = Math.max(0.001, b.w * b.lk); b.lag.position.x = -b.w * (1 - b.lk) / 2;
    }
  },
  // the top bar for the monster you last hit, when nothing is under the mouse
  top() {
    const mb = $('#monbar'); if (!mb || !mb.hidden) return; const m = G.engaged;
    if (!m || m.dead || G.time - (m.engT || 0) > this.SHOW || !G.zone || !G.zone.monsters.includes(m)) return;
    mb.hidden = false; const nm = mb.querySelector('.nm'); nm.textContent = m.name; nm.style.color = m.boss ? '#e0a040' : m.unique ? '#c9a463' : m.champ ? '#7b8cff' : '#e6dcc6';
    mb.querySelector('.ty').textContent = `${m.D ? m.D.type : ''} · level ${m.lvl}`; mb.querySelector('.bar i').style.width = (m.life / m.maxLife * 100) + '%';
    mb.querySelector('.md').textContent = (m.mods || []).map(k => CHAMP_MODS[k] ? CHAMP_MODS[k].name : k).join(', ') + (m.minionOf ? ' · Minion' : '');
  },
};
damageMonster = wrap(damageMonster, function (orig, m, pkt, src, ...a) {
  const r = orig(m, pkt, src, ...a);
  try { if (m && !m.dead) { const pl = G.player, mine = src && (src === pl || src.team === 'p' || src.owner === pl); if (mine) { MBAR.touch(m); if (src === pl || src.owner === pl) G.engaged = m; else if (!G.engaged || G.engaged.dead) G.engaged = m; } } } catch (e) { }
  return r;
});
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) { try { if (src && src.type === 'monster') { MBAR.touch(src); if (!G.engaged || G.engaged.dead || G.time - (G.engaged.engT || 0) > 2) G.engaged = src; } } catch (e) { } return orig(pkt, src, ...a); });
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { MBAR.tick(dt); } catch (e) { console.warn('mbars', e); } return r; });
UI.update = wrap(UI.update, function (orig, ...a) { const r = orig.apply(this, a); try { MBAR.top(); } catch (e) { } return r; });
changeZone = wrap(changeZone, function (orig, ...a) { MBAR.live.clear(); G.engaged = null; return orig(...a); });

// ---- shop on the phone ----
const QSELL = {
  on: (() => { try { return localStorage.getItem('hollowmarch_tapsell') === '1'; } catch (e) { return false; } })(),
  set(v) { this.on = v; try { localStorage.setItem('hollowmarch_tapsell', v ? '1' : '0'); } catch (e) { } },
  rareJunk(it) { const B = BASES[it.base]; return it.rarity === 'rare' && QOL.ORDER[B.slot] !== undefined && !it.rw && !it.tier && !it.eg && !(it.socketed && it.socketed.length) && !it.charm; },
};
// in tap-to-sell mode a tap on a pack item sells it instead of opening the item sheet
if (typeof TOUCH !== 'undefined') TOUCH.sheet = wrap(TOUCH.sheet, function (orig, hit, grid, kind) {
  if (QSELL.on && kind === 'inv' && UI.open_ && UI.open_.vendor && UI.vendorKind !== 'gamble' && hit && hit.it && typeof rightSell === 'function') { rightSell(hit.it, grid); return; }
  return orig.call(this, hit, grid, kind);
});
UI.renderVendor = wrap(UI.renderVendor, function (orig, ...a) {
  const r = orig.apply(this, a); const el = $('#pVendor'), p = G.player; if (!el || !this.vendorStock || this.vendorKind === 'gamble') return r;
  const box = document.createElement('div'); box.className = 'qsrow';
  const stop = b => { b.addEventListener('mousedown', e => e.stopPropagation()); b.addEventListener('touchstart', e => e.stopPropagation(), { passive: true }); };
  const t = document.createElement('button'); t.className = 'btn qtap' + (QSELL.on ? ' on' : ''); t.textContent = LANGX.tr(QSELL.on ? 'Tap to sell: on' : 'Tap to sell: off'); stop(t);
  t.onclick = e => { e.stopPropagation(); QSELL.set(!QSELL.on); AudioSys.play('click'); toast(LANGX.tr(QSELL.on ? 'Tap an item in your pack to sell it.' : 'Tap an item to see its options.'), '#e8c860'); this.refreshOpen(); };
  box.appendChild(t);
  const rares = p.inv.items.filter(e => QSELL.rareJunk(e.it) || QOL.junk(e.it));
  if (rares.some(e => QSELL.rareJunk(e.it))) {
    const total = rares.reduce((s, e) => s + this.price(e.it, false), 0), lbl = () => LANGX.tr('Sell common, magic and rare gear') + ` (${rares.length}, ${total}g)`;
    const b = document.createElement('button'); b.className = 'btn qsell'; b.textContent = lbl(); stop(b);
    b.onclick = e => { e.stopPropagation(); if (G.held) return;
      if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = LANGX.tr('Tap again to sell') + ` ${rares.length}`; b.style.borderColor = '#c33'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = lbl(); b.style.borderColor = ''; } }, 3000); return; }
      let g = 0, n = 0; for (const j of p.inv.items.filter(e => QSELL.rareJunk(e.it) || QOL.junk(e.it))) { const v = this.price(j.it, false); p.inv.remove(j.it); p.gold += v; g += v; n++; if (this.vendorKind === 'smith') this.vendorStock.autoAdd(j.it); }
      AudioSys.play('gold'); toast(LANGX.tr('Sold') + ` ${n} · +${g} ` + LANGX.tr('gold'), '#e8c860'); this.dirty = true; this.refreshOpen(); };
    box.appendChild(b);
  }
  const old = el.querySelector('.qsell:not(.qsrow .qsell)'); if (old) box.insertBefore(old, t.nextSibling);
  const row = el.querySelector('.grid').nextElementSibling; (row || el).after(box); return r;
});
{ const st = document.createElement('style'); st.textContent = `.qsrow{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.qtap{min-height:38px;padding:0 12px;font-size:13px}.qtap.on{border-color:var(--gold);color:var(--gold);background:rgba(201,164,99,.16)}body.touch .qtap{min-height:44px}`; document.head.appendChild(st); }
try { for (const [a, b] of [['Tap to sell: on', 'Vânzare la atingere: pornită'], ['Tap to sell: off', 'Vânzare la atingere: oprită'], ['Tap an item in your pack to sell it.', 'Atinge un item din rucsac ca să-l vinzi.'], ['Tap an item to see its options.', 'Atinge un item ca să vezi opțiunile.'], ['Sell common, magic and rare gear', 'Vinde echipamentul comun, magic și rar']]) LANGX.map.set(a, b); } catch (e) { }
window.__MBAR = MBAR; window.__QSELL = QSELL; window.__dmgMon = (...a) => damageMonster(...a);
