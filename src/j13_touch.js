// ===================== TOUCH CONTROLS (phones and tablets) =====================
const TOUCH = {
  on: false, lastTouch: -1e9, joy: null, pinch: null, canvasId: null, held: {}, sheetFor: null,
  isTouchEv() { return performance.now() - this.lastTouch < 900; },
  init() {
    const coarse = matchMedia && matchMedia('(pointer:coarse)').matches;
    document.addEventListener('touchstart', () => { this.lastTouch = performance.now(); if (!this.on) this.enable(); }, { capture: true, passive: true });
    this.build();
    if (coarse || navigator.maxTouchPoints > 0 && !matchMedia('(pointer:fine)').matches) this.enable();
  },
  enable() {
    if (this.on) return; this.on = true; UI.touch = true; document.body.classList.add('touch'); G.keepLabels = true;
    try { if (GFX.el) GFX.apply(); onResize(); } catch (e) { }
    const f = document.querySelector('#title .foot'); if (f) f.textContent = 'An original dark-fantasy action RPG. On a phone: hold landscape, drag the left stick to move, tap enemies or the attack button to fight, tap the skill buttons to cast. Pinch to zoom.';
  },
  build() {
    const app = $('#app');
    const joy = document.createElement('div'); joy.id = 'tjoy'; joy.innerHTML = '<i></i>'; app.appendChild(joy);
    const pad = document.createElement('div'); pad.id = 'tpad'; app.appendChild(pad);
    const top = document.createElement('div'); top.id = 'ttop';
    top.innerHTML = `<button class="tb" data-t="pet" title="Pet">Pet</button><button class="tb" data-t="map" title="Map">Map</button>`;
    app.appendChild(top);
    const sh = document.createElement('div'); sh.id = 'tsheet'; sh.hidden = true; app.appendChild(sh);
    // joystick
    const jStart = e => { e.preventDefault(); AudioSys.init(); const t = e.changedTouches[0], r = vrect(joy); this.joy = { id: t.identifier, cx: r.left + r.width / 2, cy: r.top + r.height / 2, dx: 0, dy: 0, R: r.width / 2 }; this.joyMove(t); };
    joy.addEventListener('touchstart', jStart, { passive: false });
    joy.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (this.joy && t.identifier === this.joy.id) this.joyMove(t); }, { passive: false });
    const jEnd = e => { for (const t of e.changedTouches) if (this.joy && t.identifier === this.joy.id) { this.joy = null; joy.firstChild.style.transform = ''; const p = G.player; if (p && p.cmd && p.cmd.joy) p.cmd = null; } };
    joy.addEventListener('touchend', jEnd); joy.addEventListener('touchcancel', jEnd);
    top.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b || !G.player) return; AudioSys.play('click'); const k = b.dataset.t, p = G.player;
      if (k === 'labels') { G.keepLabels = !G.keepLabels; b.classList.toggle('on', G.keepLabels); }
      else if (k === 'portal') useScroll();
      else if (k === 'map') { G.mapOn = !G.mapOn; b.classList.toggle('on', G.mapOn); }
      else if (k === 'swap') { const t = p.swap; p.swap = { rh: p.equip.rh || null, lh: p.equip.lh || null }; p.equip.rh = t.rh; p.equip.lh = t.lh; p.swapSet ^= 1; recalc(p); refreshPlayerGear(p); UI.dirty = true; toast(`Weapon set ${p.swapSet ? 'II' : 'I'}`); }
      else if (k === 'pet') { if (typeof togglePet === 'function') togglePet(); } });
    // skill pad (rebuilt when skills change)
    pad.addEventListener('touchstart', e => { const b = e.target.closest('[data-s]'); if (!b) return; e.preventDefault(); AudioSys.init(); const id = b.dataset.s; for (const t of e.changedTouches) this.held[t.identifier] = { id, t: 0 }; b.classList.add('dn'); this.fire(id); }, { passive: false });
    const pEnd = e => { for (const t of e.changedTouches) delete this.held[t.identifier]; pad.querySelectorAll('.dn').forEach(x => x.classList.remove('dn')); };
    pad.addEventListener('touchend', pEnd); pad.addEventListener('touchcancel', pEnd);
    // a finger lifted anywhere ends its hold, even when the button under it was rebuilt meanwhile (that used to leave a skill firing forever)
    this.live = new Set();
    document.addEventListener('touchstart', e => { for (const t of e.changedTouches) this.live.add(t.identifier); }, { capture: true, passive: true });
    const dEnd = e => { for (const t of e.changedTouches) { this.live.delete(t.identifier); delete this.held[t.identifier]; } if (!e.touches.length) { this.live.clear(); for (const k in this.held) delete this.held[k]; mouseL = false; this.canvasId = null; } pad.querySelectorAll('.dn').forEach(x => x.classList.remove('dn')); };
    document.addEventListener('touchend', dEnd, { capture: true, passive: true }); document.addEventListener('touchcancel', dEnd, { capture: true, passive: true });
    addEventListener('blur', () => { for (const k in this.held) delete this.held[k]; this.live.clear(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const k in this.held) delete this.held[k]; this.live.clear(); } });
    pad.addEventListener('mousedown', e => { const b = e.target.closest('[data-s]'); if (!b || this.isTouchEv()) return; this.fire(b.dataset.s); });
    // canvas: tap / hold to act, pinch to zoom
    const cv = renderer.domElement; cv.style.touchAction = 'none';
    cv.addEventListener('touchstart', e => {
      e.preventDefault(); AudioSys.init(); UI.hideTip(); $('#skpick').hidden = true; this.hideSheet();
      if (inTitle || G.paused || !G.player) return;
      const all = [...e.touches].filter(t => t.target === cv);
      if (all.length >= 2) { mouseL = false; this.canvasId = null; const [a, b] = all; this.pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), cd: camDist }; return; }
      const t = e.changedTouches[0]; this.canvasId = t.identifier; UI.mouse = vpt(t.clientX, t.clientY); detectHover();
      if (G.held) { spawnLoot(G.held.it, G.player.x, G.player.z, 0, 1); UI.setHeld(null); UI.dirty = true; return; }
      mouseL = true; holdT = 0.18; leftAction(true);
    }, { passive: false });
    cv.addEventListener('touchmove', e => { e.preventDefault();
      if (this.pinch) { const all = [...e.touches].filter(t => t.target === cv); if (all.length >= 2) { const [a, b] = all; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); camDist = clamp(this.pinch.cd * this.pinch.d / Math.max(20, d), 14, 40); } return; }
      for (const t of e.changedTouches) if (t.identifier === this.canvasId) UI.mouse = vpt(t.clientX, t.clientY); }, { passive: false });
    const cEnd = e => { for (const t of e.changedTouches) if (t.identifier === this.canvasId) { this.canvasId = null; mouseL = false; } if (e.touches.length < 2) this.pinch = null; };
    cv.addEventListener('touchend', cEnd); cv.addEventListener('touchcancel', cEnd);
  },
  joyMove(t) { const J = this.joy; const [tx, ty] = vpt(t.clientX, t.clientY); let dx = tx - J.cx, dy = ty - J.cy; const d = Math.hypot(dx, dy), m = J.R * 0.9; if (d > m) { dx *= m / d; dy *= m / d; } J.dx = dx / m; J.dy = dy / m; $('#tjoy i').style.transform = `translate(${dx}px,${dy}px)`; },
  // world direction for a screen vector: camera sits at +x+z, so screen up is (-1,-1) and screen right is (1,-1)
  screenToWorld(dx, dy) { const s = Math.SQRT1_2; return [(dx + dy) * s, (dy - dx) * s]; },
  update(dt) {
    if (!this.on || !G.player || inTitle) return; const p = G.player;
    if (this.joy && !p.dead) { const J = this.joy, mag = Math.hypot(J.dx, J.dy);
      if (mag > 0.18) { const [wx, wz] = this.screenToWorld(J.dx / mag, J.dy / mag); const x = p.x + wx * 1.4, z = p.z + wz * 1.4; G.run = mag > 0.75 || G.runPref; p.cmd = { type: 'move', x, z, path: [[x, z]], joy: true }; mouseL = false; } }
    for (const k in this.held) { if (this.live && !this.live.has(+k)) { delete this.held[k]; continue; } const h = this.held[k]; h.t += dt; if (h.t > 0.28) { h.t = 0.1; this.fire(h.id, true); } }
    this.padT = (this.padT || 0) - dt; if (this.padT <= 0) { this.padT = 0.25; this.renderPad(); }
  },
  padList() {
    const p = G.player; const acts = Object.keys(SKILLS).filter(id => SKILLS[id].cls === p.cls && SKILLS[id].type === 'active' && p.skills[id]);
    const order = [p.binds.R, ...Object.values(p.binds.F), ...acts]; const seen = new Set(), out = [];
    for (const id of order) if (id && id !== 'attack' && SKILLS[id] && p.skills[id] && !seen.has(id)) { seen.add(id); out.push(id); }
    return out.slice(0, 6);
  },
  renderPad() {
    const p = G.player, pad = $('#tpad'); const list = this.padList(); const atk = p.binds.L || 'attack';
    const key = atk + '|' + list.join(',') + '|' + list.map(id => canUseSkill(p, id, true) ? 1 : 0).join('');
    if (key === this.padKey) return; this.padKey = key;
    // same buttons, only their usable state changed: update in place so a finger on a button keeps its button
    const skey = atk + '|' + list.join(','); if (skey === this.padSKey && pad.children.length === list.length + 2) { list.forEach((id, i) => { const el = pad.children[i + 1]; if (el) el.classList.toggle('off', !canUseSkill(p, id, true)); }); return; } this.padSKey = skey;
    pad.innerHTML = `<div class="tbtn big" data-s="${atk}" style="background-image:url('${skillIconURL(atk)}')"></div>` + list.map((id, i) => `<div class="tbtn s${i} ${canUseSkill(p, id, true) ? '' : 'off'}" data-s="${id}" style="background-image:url('${skillIconURL(id)}')"></div>`).join('') +
      `<div class="tbtn pot" data-s="#pot" title="Drink a healing draught"></div>`;
  },
  nearestMonster(range) { const p = G.player; let best = null, bd = range; for (const m of G.zone.monsters) { if (m.dead || !m.mesh.visible || m.ally) continue; const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd && losClear(p.x, p.z, m.x, m.z, 0.1)) { bd = d; best = m; } } return best; },
  nearestCorpse(range) { const p = G.player; let best = null, bd = range; for (const m of G.zone.monsters) { if (!m.dead || m.raised || m.boss) continue; const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd) { bd = d; best = m; } } return best; },
  fire(id, repeat) {
    const p = G.player; if (!p || p.dead || inTitle || G.paused) return;
    if (id === '#pot') { if (repeat) return; const i = p.belt.findIndex(sl => sl.length && /hp|rj/.test(BASES[sl[0].base].belt || '')); drinkBelt(i >= 0 ? i : p.belt.findIndex(sl => sl.length)); return; }
    if (p.busy > 0 || p.spin) return;
    const melee = id === 'attack' || id === 'cleave' || id === 'shatter';
    const S = SKILLS[id]; const range = melee && !p.S.ranged ? 9 : 15;
    const t = G.hover && G.hover.type === 'monster' && !G.hover.dead && Math.hypot(G.hover.x - p.x, G.hover.z - p.z) < range ? G.hover : this.nearestMonster(range);
    let fx = p.x + Math.sin(p.rot) * 5, fz = p.z + Math.cos(p.rot) * 5;
    if (id === 'gravecall' || id === 'gravechanter') { const c = this.nearestCorpse(8); const X = c ? c.x : t ? (p.x + t.x) / 2 : p.x + Math.sin(p.rot) * 2.5, Z = c ? c.z : t ? (p.z + t.z) / 2 : p.z + Math.cos(p.rot) * 2.5; p.cmd = null; startCast(p, id, X, Z, null); return; }
    if (S && /corpse/.test(id)) { const c = this.nearestCorpse(12); if (c) { fx = c.x; fz = c.z; } else if (!repeat) { toast('No corpse nearby.', '#9be39d'); } if (!c) return; startCast(p, id, fx, fz, null); return; }
    if (id === 'attack' || id === 'cleave') { if (t) p.cmd = { type: 'attack', target: t, skill: id }; else { p.cmd = null; startAttack(p, null, id, fx, fz); } return; }
    p.cmd = null; startCast(p, id, t ? t.x : fx, t ? t.z : fz, t);
  },
  // ---- item action sheet (replaces right-click / ctrl-click on touch) ----
  sheet(hit, grid, kind) {
    const it = hit.it, B = BASES[it.base], el = $('#tsheet'), U = UI, p = G.player; this.sheetFor = it;
    const acts = [];
    if (kind === 'vendor') acts.push(['buy', `Buy (${U.price(it, true)} g)`]);
    else {
      const usable = B.slot === 'potion' || B.slot === 'scroll' || B.use;
      if (B.slot && SLOT_OK[B.slot]) acts.push(['use', 'Equip']); else if (usable) acts.push(['use', 'Use']);
      if (B.slot === 'potion' && kind === 'inv') acts.push(['belt', 'To belt']);
      if (U.open_.vendor && kind === 'inv') acts.push(['sell', `Sell (${U.price(it, false)} g)`]);
      if (U.open_.stash && (kind === 'inv' || kind === 'stash')) acts.push(['xfer', kind === 'inv' ? 'To stash' : 'To bag']);
      if (U.open_.cube && (kind === 'inv' || kind === 'cube')) acts.push(['xfer', kind === 'inv' ? 'To crucible' : 'To bag']);
      acts.push(['move', 'Move']);
      if (kind === 'inv') acts.push(['drop', 'Drop']);
    }
    el.innerHTML = `<div class="tip">${itemTipHTML(it, kind === 'vendor' ? { buy: U.price(it, true) } : U.open_.vendor ? { sell: U.price(it, false) } : {})}</div><div class="acts">${acts.map(([a, l]) => `<button class="btn" data-a="${a}">${l}</button>`).join('')}<button class="btn" data-a="x">Close</button></div>`;
    el.hidden = false; U.hideTip();
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = e => { e.stopPropagation(); const a = b.dataset.a; this.hideSheet(); if (!grid.items.includes(hit)) return;
      if (a === 'use') U.useItem(it, grid);
      else if (a === 'buy') U.buy(hit, grid);
      else if (a === 'belt') { if (addToBelt(it)) grid.remove(it); }
      else if (a === 'sell') { grid.remove(it); U.setHeld(it); U.sell(); }
      else if (a === 'xfer') { const other = U.open_.cube && (kind === 'cube' || !U.open_.stash) ? (kind === 'cube' ? p.inv : p.crucible) : (kind === 'stash' ? p.inv : p.stash); if (other.autoAdd(it)) grid.remove(it); else toast('No room.', '#d2423a'); }
      else if (a === 'move') { grid.remove(it); U.setHeld(it, kind); toast('Tap a free spot to place it, or tap the world to drop it.'); }
      else if (a === 'drop') { grid.remove(it); spawnLoot(it, p.x, p.z, 0, 1); }
      recalc(p); U.dirty = true; });
  },
  equipSheet(slot) {
    const p = G.player, it = p.equip[slot], el = $('#tsheet'); if (!it) return;
    el.innerHTML = `<div class="tip">${itemTipHTML(it)}</div><div class="acts"><button class="btn" data-a="un">Unequip</button><button class="btn" data-a="x">Close</button></div>`; el.hidden = false; UI.hideTip();
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = e => { e.stopPropagation(); this.hideSheet(); if (b.dataset.a === 'un' && p.equip[slot] === it) { if (p.inv.autoAdd(it)) { p.equip[slot] = null; recalc(p); refreshPlayerGear(p); UI.dirty = true; } else toast('Your bag is full.', '#d2423a'); } });
  },
  hideSheet() { const el = $('#tsheet'); if (el) el.hidden = true; this.sheetFor = null; },
  layout(s) {
    // keep the stick and skill pad clear of the HUD altar
    const hw = 860 * s, side = (VW() - hw) / 2, hh = 150 * s; const r = document.documentElement.style;
    r.setProperty('--hudh', hh + 'px');
    const beside = side > 150; r.setProperty('--tby', (beside ? 14 : hh + 10) + 'px');
    // joystick + dash: as far left as possible and a bit up, never over the life globe
    const room = side - 14, js = Math.max(96, Math.min(124, room - 8)), fits = room - 8 >= 96;
    r.setProperty('--joys', js + 'px'); r.setProperty('--joyl', (fits ? 6 : 8) + 'px'); r.setProperty('--joyb', (fits ? 34 : hh + 12) + 'px');
  }
};
window.__TOUCH = TOUCH;
