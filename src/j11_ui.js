
// ===================== UI: HUD, PANELS, INVENTORY, TOOLTIPS, AUTOMAP =====================
const CELL = 29;
function toast(msg, col) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; if (col) d.style.color = col; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 3300); while ($('#toasts').children.length > 5) $('#toasts').firstChild.remove(); }
const DOLL = { head: [125, 0, 2, 2], amulet: [194, 14, 1, 1], rh: [10, 34, 2, 4], lh: [232, 34, 2, 4], torso: [125, 66, 2, 3], ringL: [88, 162, 1, 1], belt: [125, 162, 2, 1], ringR: [194, 162, 1, 1], gloves: [10, 168, 2, 2], boots: [232, 168, 2, 2] };
const SLOT_OK = { weapon: ['rh'], shield: ['lh'], head: ['head'], torso: ['torso'], ring: ['ringL', 'ringR'], amulet: ['amulet'], belt: ['belt'], gloves: ['gloves'], boots: ['boots'] };
const UI = {
  dirty: true, open_: {}, ft: [], vendorStock: null, vendorKind: null, mouse: [0, 0], tipFor: null, mapT: 0,
  init() {
    const belt = $('#belt'); belt.innerHTML = [0, 1, 2, 3].map(i => `<div class="bslot" data-b="${i}"><span class="k">${i + 1}</span><span class="c"></span></div>`).join('');
    belt.addEventListener('mousedown', e => { const s = e.target.closest('.bslot'); if (!s) return; e.preventDefault(); const i = +s.dataset.b; if (G.held && BASES[G.held.it.base].slot === 'potion') { const sl = G.player.belt[i]; if (!sl.length || (sl[0].base === G.held.it.base && sl.length < 4)) { sl.push(G.held.it); this.setHeld(null); AudioSys.play('pickup'); } this.dirty = true; return; } drinkBelt(i); });
    belt.addEventListener('mousemove', e => { const s = e.target.closest('.bslot'); if (!s) return; const sl = G.player.belt[+s.dataset.b]; if (sl && sl.length) this.showTip(itemTipHTML(sl[0]) + `<div class="g">${sl.length} in this belt slot. Click or press ${+s.dataset.b + 1} to drink.</div>`, e); });
    belt.addEventListener('mouseleave', () => this.hideTip());
    $$('.hb').forEach(b => b.addEventListener('click', () => { AudioSys.play('click'); const k = b.dataset.p; if (k === 'map') G.mapOn = !G.mapOn; else this.toggle(k); }));
    $('#skL').addEventListener('mousedown', e => { e.stopPropagation(); this.skillPick('L'); });
    $('#skR').addEventListener('mousedown', e => { e.stopPropagation(); this.skillPick('R'); });
    ['#skL', '#skR'].forEach(s => { $(s).addEventListener('mousemove', e => { const id = G.player.binds[s === '#skL' ? 'L' : 'R']; this.showTip(skillTipHTML(id), e); }); $(s).addEventListener('mouseleave', () => this.hideTip()); });
    $('#lifeG').addEventListener('mousemove', () => { }); this.globeL = $('#lifeG canvas').getContext('2d'); this.globeM = $('#manaG canvas').getContext('2d');
    const lbl = $('#labels'); this.ftPool = []; for (let i = 0; i < 40; i++) { const d = document.createElement('div'); d.className = 'dmg'; d.hidden = true; lbl.appendChild(d); this.ftPool.push({ el: d, t: 0 }); }
    this.hoverLbl = document.createElement('div'); this.hoverLbl.className = 'lbl npc'; this.hoverLbl.hidden = true; lbl.appendChild(this.hoverLbl);
    this.lootLbls = new Map();
    document.addEventListener('mousemove', e => { this.mouse = vpt(e.clientX, e.clientY); if (G.held) this.posHeld(); });
    this.am = $('#automap'); this.amc = this.am.getContext('2d');
  },
  // ---- panel management ----
  open(k, keep) { const el = this.panelEl(k); if (!el) return; if (k === 'dialog') TUT_FLAGS.talk = 1; if (k === 'inv') TUT_FLAGS.inv = 1; if (k === 'help') { } if (!keep) { const left = ['char', 'quest', 'stash', 'vendor', 'dialog', 'way', 'help', 'cube']; if (left.includes(k)) left.forEach(o => o !== k && this.close(o)); } this.open_[k] = true; el.hidden = false; this.render(k); },
  close(k) { const el = this.panelEl(k); if (el) el.hidden = true; this.open_[k] = false; if (k === 'vendor') this.vendorKind = null; this.hideTip(); },
  toggle(k) { this.open_[k] ? this.close(k) : this.open(k); },
  closeAll() { let any = false; for (const k in this.open_) if (this.open_[k]) { this.close(k); any = true; } $('#skpick').hidden = true; return any; },
  anyLeft() { return ['char', 'quest', 'stash', 'vendor', 'dialog', 'way', 'help'].some(k => this.open_[k]); },
  panelEl(k) { return { char: $('#pChar'), inv: $('#pInv'), skill: $('#pSkill'), quest: $('#pQuest'), stash: $('#pStash'), vendor: $('#pVendor'), dialog: $('#pDialog'), way: $('#pWay'), help: $('#pHelp'), cube: $('#pCube') }[k]; },
  render(k) { const f = { char: 'renderChar', inv: 'renderInv', skill: 'renderSkills', quest: 'renderQuest', stash: 'renderStash', vendor: 'renderVendor', way: 'renderWay', help: 'renderHelp', cube: 'renderCube' }[k]; if (f) this[f](); },
  refreshOpen() { for (const k in this.open_) if (this.open_[k] && k !== 'dialog') this.render(k); },
  // ---- floating text ----
  floatText(x, y, z, v, col) { const f = this.ftPool.find(f => f.t <= 0) || this.ftPool[0]; f.t = 0.9; f.x = x + rnd(-.3, .3); f.y = y; f.z = z + rnd(-.3, .3); f.el.textContent = v; f.el.style.color = col; f.el.hidden = false; },
  zoneTitle(id) { const Z = ZONES[id], el = $('#zonename'); const D = DIFFS[G.player.difficulty || 0]; el.innerHTML = `${esc(Z.name)}<small>${esc(Z.sub)}${G.player.difficulty ? ' · <span style="color:' + D.col + '">' + esc(D.name) + '</span>' : ''}</small>`; el.style.opacity = 1; clearTimeout(this.zt); this.zt = setTimeout(() => el.style.opacity = 0, 2600); },
  // ---- per-frame ----
  update(dt) {
    const p = G.player, S = p.S;
    this.drawGlobe(this.globeL, p.life / S.maxLife, '#ff3a2a', '#6a0404', '#2a0000', dt, 0);
    { const RI = resInfo(p); this.drawGlobe(this.globeM, p.mana / S.maxMana, RI.col[0], RI.col[1], RI.col[2], dt, 1.7); }
    $('#lifeG .num').textContent = `Life: ${Math.max(0, Math.ceil(p.life))} / ${S.maxLife}`; $('#manaG .num').textContent = `${resInfo(p).name}: ${Math.floor(p.mana)} / ${S.maxMana}`;
    $('#stam i').style.height = (p.stam / S.maxStam * 100) + '%'; $('#stam').classList.toggle('walk', !G.run);
    $('#xp i').style.width = (p.level >= 30 ? 100 : p.xp / xpNeed(p.level) * 100) + '%';
    $('#xp').title = `Experience: ${p.xp} / ${xpNeed(p.level)} (level ${p.level})`;
    const ks = p.binds.L + '|' + p.binds.R; if (ks !== this._ks) { this._ks = ks; $('#skL').style.backgroundImage = `url("${skillIconURL(p.binds.L)}")`; $('#skR').style.backgroundImage = `url("${skillIconURL(p.binds.R)}")`; }
    if (this.dirty) { this.dirty = false; this.renderBelt(); this.refreshOpen(); this.renderBuffs(); $$('.hb')[2].style.color = p.skillPts ? '#f1d36b' : ''; $$('.hb')[0].style.color = p.statPts ? '#f1d36b' : ''; }
    this.buffT = (this.buffT || 0) - dt; if (this.buffT <= 0) { this.buffT = 0.5; this.renderBuffs(); }
    const rb = $('#riftbar'); if (G.zone.id === 'rift' && G.rift) { const R = G.rift; rb.hidden = false; const k = R.need ? Math.min(1, R.kills / R.need) : 0; const txt = `<b>Hollow Rift · Tier ${R.tier}</b> · ${R.mods.map(m => RIFT_MODS[m].name).join(', ')}<br>` + `<span style="float:right;color:#fff">${fmtTime(R.done ? R.secs : G.time - R.t0)}</span>` + (R.done ? 'Sealed. Claim the hoard and step through the rift.' : R.guardian ? 'The Rift Guardian walks. Destroy it!' : `Slay the rift's dwellers: ${R.kills} / ${R.need}`) + `<div class="pb"><i style="width:${R.guardian ? 100 : k * 100}%"></i></div>`; if (txt !== this._rbt) { this._rbt = txt; rb.innerHTML = txt; } } else if (!rb.hidden) rb.hidden = true;
    // monster bar
    const h = G.hover, mb = $('#monbar');
    if (h && h.type === 'monster' && !h.dead) { mb.hidden = false; mb.querySelector('.nm').textContent = h.name; mb.querySelector('.nm').style.color = h.boss ? '#e0a040' : h.unique ? '#c9a463' : h.champ ? '#7b8cff' : '#e6dcc6'; mb.querySelector('.ty').textContent = `${h.D.type}${h.boss ? ', the queen beneath' : ''} · level ${h.lvl}` + (h.status.hex > 0 ? ' · hexed' : '') + (h.status.chill > 0 ? ' · chilled' : '') + (h.status.stun > 0 ? ' · stunned' : '') + (h.status.weak > 0 ? ' · shaken' : '') + (h.status.wither > 0 ? ' · withered' : '');
      mb.querySelector('.bar i').style.width = (h.life / h.maxLife * 100) + '%'; mb.querySelector('.md').textContent = h.mods.map(m => CHAMP_MODS[m].name).join(', ') + (h.minionOf ? ' · Minion' : ''); }
    else mb.hidden = true;
    // hover label for npc/object
    const hl = this.hoverLbl;
    if (h && (h.type === 'npc' || h.type === 'obj' || h.type === 'ally')) { const v = this.toScreen(h.x, h.type === 'npc' ? 2.4 : 2.2, h.z); hl.hidden = !v; if (v) { hl.style.left = v[0] + 'px'; hl.style.top = v[1] + 'px'; hl.textContent = h.type === 'npc' ? h.name : h.type === 'ally' ? (h.name ? h.name + (h.merc ? ` (${Math.ceil(h.life)}/${h.maxLife})` : '') : 'Thrall') : (h.label || ''); hl.style.color = h.type === 'npc' || h.type === 'ally' ? '#9be39d' : '#e0c060'; } } else hl.hidden = true;
    // floating texts
    for (const f of this.ftPool) { if (f.t <= 0) continue; f.t -= dt; f.y += dt * 1.6; const v = this.toScreen(f.x, f.y, f.z); if (!v || f.t <= 0) { f.el.hidden = true; continue; } f.el.style.left = v[0] + 'px'; f.el.style.top = v[1] + 'px'; f.el.style.opacity = Math.min(1, f.t * 3); }
    this.updateLootLabels();
    if (G.mapOn) { this.mapT -= dt; if (this.mapT <= 0) { this.mapT = 0.08; this.drawMap(); } } else if (!this.am.hidden) this.am.hidden = true;
  },
  toScreen(x, y, z) { V3.set(x, y, z).project(camera); if (V3.z > 1) return null; return [(V3.x * 0.5 + 0.5) * VW(), (-V3.y * 0.5 + 0.5) * VH()]; },
  drawGlobe(c, ratio, hi, lo, deep, dt, off) {
    ratio = clamp(ratio, 0, 1); const W = 284, R = 118, cx = 142, cy = 142, t = G.time + off; c.clearRect(0, 0, W, W);
    // frame
    const fg = c.createRadialGradient(cx, cy, R, cx, cy, R + 22); fg.addColorStop(0, '#2a2016'); fg.addColorStop(0.4, '#8c6a33'); fg.addColorStop(0.6, '#c9a463'); fg.addColorStop(1, '#3a2a16'); c.fillStyle = fg; c.beginPath(); c.arc(cx, cy, R + 20, 0, TAU); c.fill();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.fillStyle = '#4a3a22'; c.beginPath(); c.arc(cx + Math.cos(a) * (R + 10), cy + Math.sin(a) * (R + 10), 4, 0, TAU); c.fill(); }
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
    const bg = c.createRadialGradient(cx - 30, cy - 30, 10, cx, cy, R); bg.addColorStop(0, '#1a1418'); bg.addColorStop(1, '#030203'); c.fillStyle = bg; c.fillRect(0, 0, W, W);
    const top = cy + R - ratio * 2 * R;
    const lg = c.createLinearGradient(0, top, 0, cy + R); lg.addColorStop(0, hi); lg.addColorStop(0.5, lo); lg.addColorStop(1, deep); c.fillStyle = lg;
    c.beginPath(); c.moveTo(0, W); for (let x = 0; x <= W; x += 6) c.lineTo(x, top + Math.sin(x * 0.045 + t * 2.2) * 4 + Math.sin(x * 0.09 - t * 3.1) * 2.5); c.lineTo(W, W); c.closePath(); c.fill();
    c.globalAlpha = 0.25; c.fillStyle = '#fff'; c.beginPath(); for (let x = 0; x <= W; x += 6) c.lineTo(x, top + Math.sin(x * 0.045 + t * 2.2) * 4); for (let x = W; x >= 0; x -= 6) c.lineTo(x, top + 3 + Math.sin(x * 0.045 + t * 2.2) * 4); c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const bx = cx + Math.sin(i * 7.1 + t * 0.6) * R * 0.6, by = cy + R - ((t * 25 + i * 47) % (ratio * 2 * R + 1)); if (by > top) { c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(bx, by, 3 + i % 3, 0, TAU); c.fill(); } }
    const gl = c.createRadialGradient(cx - 45, cy - 55, 4, cx - 35, cy - 45, 70); gl.addColorStop(0, 'rgba(255,255,255,.35)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, W);
    const sh = c.createRadialGradient(cx, cy, R * 0.6, cx, cy, R); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = sh; c.fillRect(0, 0, W, W);
    c.restore();
  },
  renderBelt() { const p = G.player; $$('.bslot').forEach((s, i) => { const sl = p.belt[i]; let img = s.querySelector('img'); if (sl.length) { if (!img) { img = document.createElement('img'); s.insertBefore(img, s.firstChild); } img.src = itemIconURL(sl[0]); s.querySelector('.c').textContent = sl.length > 1 ? sl.length : ''; } else { if (img) img.remove(); s.querySelector('.c').textContent = ''; } }); },
  renderBuffs() { const p = G.player, b = []; const add = (icon, until, name) => { const s = Math.max(0, Math.ceil(until - G.time)); b.push(`<div class="buff" title="${esc(name)}" style="background-image:url('${icon}')"><span>${s}</span></div>`); };
    if (p.buffs.warhymn) add(skillIconURL('warhymn'), p.buffs.warhymn.until, 'War Hymn'); if (p.buffs.bloodrage) add(skillIconURL('bloodrage'), p.buffs.bloodrage.until, 'Bloodrage'); if (p.buffs.expshrine) add(skillIconURL('osseinmastery').replace('osseinmastery', 'x') && svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#2a2008"/><path d="M24 6 L30 20 L44 20 L32 29 L37 43 L24 34 L11 43 L16 29 L4 20 L18 20Z" fill="#e0b040"/></svg>`), p.buffs.expshrine.until, 'Shrine of Hunger: +50% experience');
    if (p.buffs.skillshrine) add(svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#140c2a"/><circle cx="24" cy="24" r="14" fill="none" stroke="#9a8aff" stroke-width="4"/><path d="M24 12 V36 M12 24 H36" stroke="#cfc8ff" stroke-width="4"/></svg>`), p.buffs.skillshrine.until, 'Shrine of Echoes: +2 all skills');
    for (const [k, ic, nm] of (window.SHRINE_BUFFS || [])) if (p.buffs[k]) add(ic, p.buffs[k].until, nm);
    const html = b.join(''); if (html !== this._bh) { this._bh = html; $('#buffs').innerHTML = html; } else if (b.length) { const spans = $('#buffs').querySelectorAll('span'); } },
  // ---- tooltips ----
  showTip(html, e) { const t = $('#tip'); t.innerHTML = html; t.hidden = false; const r = vrect(t); const [ex, ey] = e.vx !== undefined ? [e.vx, e.vy] : vpt(e.clientX, e.clientY); let x = ex + 18, y = ey - r.height - 10; if (x + r.width > VW() - 8) x = ex - r.width - 18; if (y < 8) y = Math.min(VH() - r.height - 8, ey + 20); t.style.left = Math.max(8, x) + 'px'; t.style.top = Math.max(8, y) + 'px'; },
  hideTip() { $('#tip').hidden = true; },
  // ---- held item ----
  setHeld(it, from) { G.held = it ? { it, from } : null; const h = $('#held'); if (!it) { h.hidden = true; h.innerHTML = ''; this.clearHL(); return; } const B = BASES[it.base]; h.style.width = B.w * CELL + 'px'; h.style.height = B.h * CELL + 'px'; h.innerHTML = `<img src="${itemIconURL(it)}">`; h.hidden = false; this.posHeld(); this.hideTip(); },
  posHeld() { const h = $('#held'), B = BASES[G.held.it.base]; h.style.left = (this.mouse[0] - B.w * CELL / 2) + 'px'; h.style.top = (this.mouse[1] - B.h * CELL / 2) + 'px'; },
  clearHL() { $$('.hl').forEach(e => e.remove()); },
  // ---- grids ----
  gridHTML(grid, kind) { const w = grid.w * CELL, h = grid.h * CELL; return `<div class="grid" data-grid="${kind}" style="width:${w + 1}px;height:${h + 1}px;background-size:${CELL}px ${CELL}px">${grid.items.map((e, i) => { const B = BASES[e.it.base]; return `<div class="it ${itemCss(e.it)} ${meetsReq(e.it) ? '' : 'unmet'}" data-i="${i}" style="left:${e.x * CELL + 1}px;top:${e.y * CELL + 1}px;width:${B.w * CELL - 1}px;height:${B.h * CELL - 1}px"><img src="${itemIconURL(e.it)}"></div>`; }).join('')}</div>`; },
  bindGrid(root, grid, kind) {
    const g = root.querySelector(`[data-grid="${kind}"]`);
    const cellAt = (e) => { const r = vrect(g), [mx, my] = vpt(e.clientX, e.clientY), c = CELL * ((r.width / (g.offsetWidth || r.width)) || 1); return [(mx - r.left) / c, (my - r.top) / c]; };
    const placeXY = (e) => { const [cx, cy] = cellAt(e), B = BASES[G.held.it.base]; return [Math.round(cx - B.w / 2), Math.round(cy - B.h / 2)]; };
    g.addEventListener('contextmenu', e => e.preventDefault());
    g.addEventListener('mousedown', e => {
      e.preventDefault(); e.stopPropagation(); const [cx, cy] = cellAt(e); const hit = grid.at(Math.floor(cx), Math.floor(cy));
      if (TOUCH.on && TOUCH.isTouchEv() && !G.held && hit) { TOUCH.sheet(hit, grid, kind); return; }
      if (kind === 'vendor') { if (G.held) { this.sell(); return; } if (hit) this.buy(hit, grid); return; }
      if (G.held) {
        if (hit && canSocketInto(hit.it, G.held.it)) { insertSocket(hit.it, G.held.it); this.setHeld(null); AudioSys.play('rune'); this.dirty = true; return; }
        const [x, y] = placeXY(e); const r = grid.canPlace(G.held.it, x, y);
        if (!r.ok) { AudioSys.play('error'); return; }
        const it = G.held.it; let next = null; if (r.swap) { next = r.swap.it; grid.remove(next); } grid.add(it, x, y); AudioSys.play('drop', 0.5); this.setHeld(next, kind); this.dirty = true; recalc(G.player); return;
      }
      if (!hit) return;
      if (e.button === 2) { if (this.open_.vendor && kind === 'inv' && typeof rightSell === 'function') { rightSell(hit.it, grid); return; } this.useItem(hit.it, grid); return; }
      if (e.shiftKey && kind === 'inv' && BASES[hit.it.base].slot === 'potion') { if (addToBelt(hit.it)) { grid.remove(hit.it); this.dirty = true; } return; }
      if (e.ctrlKey && this.open_.cube && (kind === 'inv' || kind === 'cube')) { const other = kind === 'inv' ? G.player.crucible : G.player.inv; if (other.autoAdd(hit.it)) { grid.remove(hit.it); this.dirty = true; } return; }
      if (e.ctrlKey && (this.open_.stash || this.open_.vendor)) { if (this.open_.vendor && kind === 'inv') { grid.remove(hit.it); this.setHeld(hit.it); this.sell(); return; } const other = kind === 'inv' ? G.player.stash : G.player.inv; if (other.autoAdd(hit.it)) { grid.remove(hit.it); this.dirty = true; } return; }
      grid.remove(hit.it); this.setHeld(hit.it, kind); this.dragStart = [e.clientX, e.clientY]; AudioSys.play('click'); this.dirty = true;
    });
    g.addEventListener('mouseup', e => { if (!G.held || !this.dragStart) return; const d = Math.hypot(e.clientX - this.dragStart[0], e.clientY - this.dragStart[1]); this.dragStart = null; if (d < 8 || kind === 'vendor') return; const [x, y] = placeXY(e); const r = grid.canPlace(G.held.it, x, y); if (r.ok && !r.swap) { grid.add(G.held.it, x, y); this.setHeld(null); this.dirty = true; AudioSys.play('drop', 0.5); } });
    g.addEventListener('mousemove', e => {
      this.clearHL(); const [cx, cy] = cellAt(e);
      if (G.held && kind !== 'vendor') { const [x, y] = placeXY(e); const B = BASES[G.held.it.base]; const hit = grid.at(Math.floor(cx), Math.floor(cy)); const sock = hit && canSocketInto(hit.it, G.held.it); const ok = sock || grid.canPlace(G.held.it, x, y).ok; const d = document.createElement('div'); d.className = 'hl ' + (ok ? 'ok' : 'no');
        if (sock) { const hb = BASES[hit.it.base]; Object.assign(d.style, { left: hit.x * CELL + 1 + 'px', top: hit.y * CELL + 1 + 'px', width: hb.w * CELL - 1 + 'px', height: hb.h * CELL - 1 + 'px' }); } else Object.assign(d.style, { left: clamp(x, 0, grid.w - B.w) * CELL + 1 + 'px', top: clamp(y, 0, grid.h - B.h) * CELL + 1 + 'px', width: B.w * CELL - 1 + 'px', height: B.h * CELL - 1 + 'px' }); g.appendChild(d); this.hideTip(); return; }
      const hit = grid.at(Math.floor(cx), Math.floor(cy)); if (hit) this.showTip(itemTipHTML(hit.it, kind === 'vendor' ? { buy: this.price(hit.it, true) } : this.open_.vendor ? { sell: this.price(hit.it, false) } : {}) + (kind === 'inv' && BASES[hit.it.base].slot === 'potion' ? '<div class="g">Right-click to drink, Shift-click to belt</div>' : kind === 'inv' && BASES[hit.it.base].slot === 'scroll' ? '<div class="g">Right-click to open a rift</div>' : kind === 'inv' && (hit.it.rune || hit.it.shard) ? '<div class="g">Pick up and click a socketed item to insert</div>' : ''), e); else this.hideTip();
    });
    g.addEventListener('mouseleave', () => { this.clearHL(); this.hideTip(); });
  },
  useItem(it, grid) {
    const B = BASES[it.base];
    if (B.slot === 'potion') { grid.remove(it); drinkPotion(it); this.dirty = true; return; }
    if (B.slot === 'scroll') { if (useScroll()) this.dirty = true; return; }
    if (B.use) { ITEM_USE[it.base](it, grid); this.dirty = true; return; }
    if (SLOT_OK[B.slot]) { grid.remove(it); const slot = SLOT_OK[B.slot].find(s => !G.player.equip[s]) || SLOT_OK[B.slot][0]; const old = G.player.equip[slot]; if (this.equip(it, slot)) { if (old) grid.autoAdd(old) || spawnLoot(old, G.player.x, G.player.z); } else grid.autoAdd(it); this.dirty = true; }
  },
  equip(it, slot) {
    const p = G.player, B = BASES[it.base];
    if (!SLOT_OK[B.slot] || !SLOT_OK[B.slot].includes(slot)) { AudioSys.play('error'); return false; }
    if (!meetsReq(it)) { toast('You do not meet the requirements for that.', '#d2423a'); AudioSys.play('error'); return false; }
    if (slot === 'lh' && p.equip.rh && BASES[p.equip.rh.base].twoH) { toast('Both hands are on your weapon.', '#d2423a'); AudioSys.play('error'); return false; }
    if (slot === 'rh' && B.twoH && p.equip.lh) { const sh = p.equip.lh; if (!p.inv.autoAdd(sh)) { toast('No room to stow your shield.', '#d2423a'); return false; } p.equip.lh = null; }
    p.equip[slot] = it; recalc(p); refreshPlayerGear(p); AudioSys.play('drop', 0.6); return true;
  },
  // ---- inventory panel ----
  renderInv() {
    const p = G.player, el = $('#pInv');
    const slots = Object.entries(DOLL).map(([s, [x, y, w, h]]) => { const it = p.equip[s]; return `<div class="eq" data-slot="${s}" style="left:${x}px;top:${y}px;width:${w * CELL}px;height:${h * CELL}px">${it ? `<img src="${itemIconURL(it)}">` : `<div class="ph" style="background-image:url('${slotPlaceholderURL(s)}')"></div>`}</div>`; }).join('');
    el.innerHTML = `<button class="x" data-close>×</button><h2>Inventory</h2><div id="doll">${slots}<div class="eqlbl" style="left:12px;top:16px">Equipped</div></div>${this.gridHTML(p.inv, 'inv')}<div class="gold"><span>Gold</span><span>${p.gold.toLocaleString()}</span></div>`;
    el.querySelector('[data-close]').onclick = () => this.close('inv');
    this.bindGrid(el, p.inv, 'inv');
    el.querySelectorAll('.eq').forEach(d => {
      const s = d.dataset.slot;
      d.addEventListener('contextmenu', e => e.preventDefault());
      d.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); const cur = p.equip[s]; if (!G.held && cur && TOUCH.on && TOUCH.isTouchEv()) { TOUCH.equipSheet(s); return; }
        if (G.held) { if (cur && canSocketInto(cur, G.held.it)) { insertSocket(cur, G.held.it); this.setHeld(null); recalc(p); this.dirty = true; AudioSys.play('rune'); return; } const it = G.held.it; p.equip[s] = null; if (this.equip(it, s)) { this.setHeld(cur || null); } else p.equip[s] = cur; this.dirty = true; return; }
        if (cur) { if (e.button === 2) { if (p.inv.autoAdd(cur)) { p.equip[s] = null; recalc(p); refreshPlayerGear(p); this.dirty = true; } return; } p.equip[s] = null; recalc(p); refreshPlayerGear(p); this.setHeld(cur, 'equip'); this.dirty = true; } });
      d.addEventListener('mousemove', e => { const it = p.equip[s]; if (G.held) { this.hideTip(); d.style.borderColor = SLOT_OK[BASES[G.held.it.base].slot]?.includes(s) || (it && canSocketInto(it, G.held.it)) ? '#4c4' : '#c33'; return; } if (it) this.showTip(itemTipHTML(it, this.open_.vendor ? { sell: this.price(it, false) } : {}), e); });
      d.addEventListener('mouseleave', () => { d.style.borderColor = ''; this.hideTip(); });
    });
  },
  renderCube() { const p = G.player, el = $('#pCube');
    el.innerHTML = `<button class="x" data-close>×</button><h2>Ashen Crucible</h2><div style="display:flex;gap:12px;align-items:flex-start">${this.gridHTML(p.crucible, 'cube')}<div style="flex:1;font-size:12px;color:var(--dim)">${RECIPES.map(r => `<div style="margin-bottom:5px">• ${esc(r.name)}</div>`).join('')}</div></div><button class="btn" id="bTrans" style="width:100%;margin-top:10px">Transmute</button><div class="g" style="font-size:12px;color:var(--dim);margin-top:6px">Ctrl-click moves items between your pack and the crucible.</div>`;
    el.querySelector('[data-close]').onclick = () => this.close('cube'); this.bindGrid(el, p.crucible, 'cube');
    el.querySelector('#bTrans').onclick = () => { const out = transmute(p.crucible); if (!out) { toast('The crucible hisses. Nothing answers that combination.', '#9a968e'); AudioSys.play('error'); return; } AudioSys.play('rune'); AudioSys.play('fire', 0.6); FX.burst(p.x, 1.2, p.z, 0xff8a30, 40, 3, { up: 1.5, size: 0.35 }); toast(`Transmuted: ${out.map(itemName).join(', ')}.`, '#ff9a4a'); saveGame(); this.dirty = true; }; },
  renderStash() { const p = G.player, el = $('#pStash'); ensureStash(p); el.innerHTML = `<button class="x" data-close>×</button><h2>Stash</h2>${stashTabsHTML(p)}${this.gridHTML(p.stash, 'stash')}<div class="g" style="margin-top:8px;font-size:13px;color:var(--dim)">Saved with your hero. Ctrl-click moves items between stash and pack.</div>`; el.querySelector('[data-close]').onclick = () => this.close('stash'); bindStashTabs(el, this); this.bindGrid(el, p.stash, 'stash'); },
  // ---- vendors ----
  price(it, buy) { if (it.gamble) return buy ? gamblePrice(it) : 1; return buy ? itemValue(it) : Math.max(1, Math.floor(itemValue(it) / 4)); },
  openVendor(kind) {
    const p = G.player; this.vendorKind = kind; const g = new Grid(10, 8);
    if (kind === 'smith') { for (let i = 0; i < 16; i++) { let it = genGear(Math.max(1, p.level + 1), 0); if (it.rarity === 'unique' || it.rarity === 'rare' || it.rarity === 'set') it = newItem(it.base, { ilvl: it.ilvl }); if (BASES[it.base].jewel) continue; g.autoAdd(it); } for (let i = 0; i < 3; i++) g.autoAdd(newItem('key')); }
    else if (kind === 'peddler') peddlerStock(g);
    else if (kind === 'gamble') gambleStock(g);
    else { ['hpot1', 'hpot1', 'hpot2', 'mpot1', 'mpot1', 'mpot2', 'rpot', 'scroll', 'scroll', 'scroll', 'key', 'key'].forEach(b => { if (BASES[b].lvl <= p.level + 1) g.autoAdd(newItem(b)); }); }
    this.vendorStock = g; this.open('vendor'); this.open('inv', true);
  },
  buy(e, grid) { const p = G.player, it = e.it, cost = this.price(it, true); if (p.gold < cost) { toast('You cannot afford that.', '#d2423a'); AudioSys.play('error'); return; }
    const copy = it.gamble ? gambleRoll(it) : this.vendorKind === 'healer' || it.base === 'key' ? newItem(it.base) : it; if (!(BASES[copy.base].slot === 'potion' && addToBelt(copy)) && !p.inv.autoAdd(copy)) { toast('Your pack is full.', '#d2423a'); return; }
    if (copy === it || it.gamble) { grid.remove(it); if (it.gamble) for (let i = 0; i < 8 && !grid.autoAdd(gambleBase()); i++); } p.gold -= cost; AudioSys.play('gold'); this.dirty = true; },
  sell() { const p = G.player, it = G.held.it, v = this.price(it, false); p.gold += v; if (this.vendorKind === 'smith' && BASES[it.base].slot !== 'potion') this.vendorStock.autoAdd(it); this.setHeld(null); AudioSys.play('gold'); toast(`Sold ${itemName(it)} for ${v} gold.`); this.dirty = true; },
  repairCost() { const p = G.player; let c = 0; for (const s of EQ_SLOTS) { const it = p.equip[s]; if (it && it.maxDur) c += (it.maxDur - it.dur) * 3; } return c; },
  renderVendor() {
    const p = G.player, el = $('#pVendor'), kind = this.vendorKind; if (!this.vendorStock) return; const rc = this.repairCost();
    el.innerHTML = `<button class="x" data-close>×</button><h2>${kind === 'gamble' ? 'Games of Chance' : kind === 'peddler' ? "Mott's Rare Wares" : kind === 'smith' ? 'The Forge' : 'Remedies'}</h2>${this.gridHTML(this.vendorStock, 'vendor')}<div style="display:flex;gap:8px;margin-top:10px;align-items:center;justify-content:space-between"><span class="g" style="font-size:13px;color:var(--dim)">Click to buy. Drop or Ctrl-click an item here to sell.</span>${kind === 'smith' ? `<button class="btn" id="bRepair" ${rc && p.gold >= rc ? '' : 'disabled'}>Repair all${rc ? ` (${rc}g)` : ''}</button>` : ''}</div>`;
    el.querySelector('[data-close]').onclick = () => this.close('vendor'); this.bindGrid(el, this.vendorStock, 'vendor');
    el.onmousedown = e => { if (G.held && !e.target.closest('.grid') && !e.target.closest('button')) { e.preventDefault(); this.sell(); } };
    const rb = el.querySelector('#bRepair'); if (rb) rb.onclick = () => { if (p.gold < rc) return; p.gold -= rc; for (const s of EQ_SLOTS) { const it = p.equip[s]; if (it && it.maxDur) it.dur = it.maxDur; } recalc(p); AudioSys.play('hit'); toast('Bram hammers your gear back into shape.'); this.dirty = true; };
  },
  mercCost(k) { return MERCS[k].cost + G.player.level * 30; },
  reviveCost() { return 150 + G.player.level * 25; },
  hireMerc(k) { const p = G.player, c = this.mercCost(k); if (p.gold < c) return; p.gold -= c; G.summons.filter(s => s.merc).forEach(s => { scene.remove(s.mesh); }); G.summons = G.summons.filter(s => !s.merc);
    const nm = pick(['Edda', 'Rook', 'Calla', 'Bastien', 'Moira', 'Tobin', 'Sella', 'Garran', 'Fenn', 'Ivo']); p.merc = { type: k, name: nm, dead: false }; spawnMerc(); AudioSys.play('gold'); toast(`${nm} the ${MERCS[k].name} joins you.`, '#9be39d'); saveGame(); this.dirty = true; },
  reviveMerc() { const p = G.player, c = this.reviveCost(); if (!p.merc || p.gold < c) return; p.gold -= c; p.merc.dead = false; G.summons = G.summons.filter(s => !s.merc || !s.dead); spawnMerc(); AudioSys.play('shrine'); toast(`${p.merc.name} rises, ready to fight again.`, '#9be39d'); saveGame(); this.dirty = true; },
  // ---- dialogs ----
  dialog(n) {
    const p = G.player, el = $('#pDialog'); const lines = {
      smith: ['The blight eats iron as fast as flesh. Bring me what you find out there, and I will make it worth your while.', 'Saint Imrel\'s ossuary was sealed for a reason. Somebody unsealed it.'],
      healer: ['Sit. Breathe. The fire keeps the thorns away, and I keep you breathing.', 'Your wounds are tended. Take a draught or two before you go back into the dark.'],
      elder: ['The Sunken Crown drowned two hundred years ago. What rots beneath it has finally grown roots.', 'Every ember you carry out of this camp is one less the thorns can smother.'],
      captain: ['Steel for hire, and honest steel at that. Pay the bond and one of mine will walk beside you.', 'My people do not run. They do sometimes die. I can fix that too, for a fee.'],
      guard: ['Mind the fens. The ashlings come in packs, and their hexers raise the fallen.', 'Hold fast, Warden-friend. The gate stays open while you breathe.'],
      peddler: ['Mott, at your service. I go where the coin goes, and lately the coin goes where the monsters are.', 'Rare goods, fair-ish prices. No refunds. Most of my customers are dead before they could ask.'] }[n.role] || ['...'];
    if ((n.act || 1) === 2 && lines) { const L2 = { smith: ['Salt eats steel faster than blight. Bring me glass-forged ore and I will make you something that lasts.', 'The Vaults sing at night. I have stopped hearing it. I think.'], healer: ['Drink. The sea air dries the blood before it can clot.', 'You smell of the Barrens. Sit, and let me wash the salt from your wounds.'], elder: ['Saltreach was a port once, before the Regent sang the sea still.', 'Every ship we lose becomes glass. Every sailor becomes a choir-voice.'], guard: ['The scuttlers come out when the sun is highest. Mind your ankles.', 'If you hear singing on the road, it is already too late to run.'] }[n.role]; if (L2) lines.splice(0, lines.length, ...L2); }
    if ((n.act || 1) === 3 && lines) { const L3 = { smith: ['Stone does not rust, but it does crack. Bring me anything the Weald has not yet petrified.', 'We forge with cold hammers here. Fire makes the lichen angry.'], healer: ['Breathe slowly. The spores settle in the lungs of those who hurry.', 'Your skin is greying at the edges. Drink, before it reaches the heart.'], elder: ['Stillhold has stood for six hundred years because we learned to be very quiet.', 'The Hollow King floated up from the Sunken Crown and walked inland. Everything he passed turned to stone.'], guard: ['Basilisks hunt by sound. If you must scream, scream after you are dead.', 'The cloister bells have not rung since the abbey fell. If you hear them, run toward them. Someone is still alive.'] }[n.role]; if (L3) lines.splice(0, lines.length, ...L3); }
    if (n.role === 'healer') { p.life = p.S.maxLife; p.mana = p.S.maxMana; p.pois = null; p.chill = 0; AudioSys.play('shrine', 0.6); FX.burst(p.x, 1, p.z, 0xff5a5a, 30, 2, { up: 1.5, size: 0.3 }); }
    let qmsg = '';
    if (n.role === 'elder') {
      for (const q of QUESTS) { if ((q.act || 1) !== (n.act || 1)) continue; const s = p.quests[q.id] || 0;
        if (s === 0) { p.quests[q.id] = 1; qmsg += `<p><b class="cz" style="color:var(--gold)">${esc(q.name)}</b>: ${esc(q.desc[0])}</p>`; AudioSys.play('quest'); }
        if (s === 2) { p.quests[q.id] = 3; qmsg += `<p><b class="cz" style="color:var(--good)">${esc(q.name)} complete.</b> Reward: ${esc(q.reward)}.</p>`; AudioSys.play('quest');
          if (q.id === 'embers') { p.gold += 300; const r = genGear(5, 100, 'rare'); const ring = newItem('ring', { ilvl: 6 }); makeRare(ring); if (!p.inv.autoAdd(ring)) spawnLoot(ring, p.x, p.z); }
          if (q.id === 'salthag') { p.gold += 800; const am = newItem('amulet', { ilvl: 16 }); makeRare(am); if (!p.inv.autoAdd(am)) spawnLoot(am, p.x, p.z); } if (q.id === 'regent') { p.skillPts += 2; p.statPts += 5; } questReward(q.id); if (q.id === 'choir') p.skillPts += 1; if (q.id === 'vespers') p.statPts += 5; if (q.id === 'matriarch') p.skillPts += 2; this.dirty = true; } }
      if (!qmsg) { const active = QUESTS.find(q => (q.act || 1) === (n.act || 1) && p.quests[q.id] === 1); if (active) qmsg = `<p style="color:var(--dim)">${esc(active.desc[0])}</p>`; }
    }
    el.innerHTML = `<button class="x" data-close>×</button><div class="dlg"><div class="who">${esc(n.name)}</div><p>${esc(pick(lines))}</p>${qmsg}<div class="opts">${n.role === 'smith' ? '<button class="btn" data-a="trade">Trade and repair</button>' : ''}${n.role === 'healer' ? '<button class="btn" data-a="heal">Buy remedies</button><button class="btn" data-a="gamble">Games of chance (unknown gear)</button>' : ''}${n.role === 'captain' ? bountyDialog(this) : ''}${n.role === 'elder' ? '<button class="btn" data-a="quests">Quest log</button>' : ''}${n.role === 'peddler' ? '<button class="btn" data-a="peddle">Browse rare wares</button>' : ''}${n.role === 'smith' ? '<button class="btn" data-a="cube">Use the Ashen Crucible</button>' : ''}${n.role === 'captain' ? Object.entries(MERCS).map(([k, M]) => `<button class="btn" data-a="hire_${k}" ${p.gold >= this.mercCost(k) ? '' : 'disabled'}>Hire an ${esc(M.name)} (${this.mercCost(k)}g)${p.merc && !p.merc.dead && p.merc.type === k ? ' · replaces yours' : ''}</button><div style="font-size:12px;color:var(--dim);margin:-2px 0 4px">${esc(M.desc)}</div>`).join('') + (p.merc && p.merc.dead ? `<button class="btn" data-a="revive" ${p.gold >= this.reviveCost() ? '' : 'disabled'}>Raise ${esc(p.merc.name)} (${this.reviveCost()}g)</button>` : '') : ''}<button class="btn" data-a="bye">Farewell</button></div></div>`;
    el.querySelector('[data-close]').onclick = () => this.close('dialog');
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { AudioSys.play('click'); const a = b.dataset.a; this.close('dialog'); if (a === 'trade') this.openVendor('smith'); if (a === 'heal') this.openVendor('healer'); if (a === 'quests') this.open('quest'); if (a === 'cube') { this.open('cube'); this.open('inv', true); } if (a.startsWith('hire_')) this.hireMerc(a.slice(5)); if (a === 'revive') this.reviveMerc(); if (a === 'peddle') this.openVendor('peddler'); if (a === 'gamble') this.openVendor('gamble'); if (a[0] === 'b' && /^b(take|abandon|claim)$/.test(a)) bountyAction(this, a); });
    this.open('dialog'); saveGame();
  },
  // ---- character ----
  renderChar() {
    const p = G.player, S = p.S, C = CLASSES[p.cls]; const el = $('#pChar');
    const row = (k, label) => `<div class="statrow"><span>${label}</span><b>${S[k]}${S[k] !== p.attr[k] ? ` <small style="color:var(--magic)">(${p.attr[k]})</small>` : ''}</b><button class="plus" data-s="${k}" ${p.statPts ? '' : 'disabled'}>+</button></div>`;
    const w = S.weapon; const mon = G.hover && G.hover.type === 'monster' ? G.hover : null;
    const hcTxt = `${Math.round(hitChance(S.ar, 20 + p.level * 7, p.level, p.level))}% vs. a typical level ${p.level} foe`;
    el.innerHTML = `<button class="x" data-close>×</button><h2>${esc(p.name)}</h2>
      <div class="kv"><span>Class</span><span>${C.name}</span><span>Level</span><span>${p.level}</span><span>Experience</span><span>${p.xp.toLocaleString()} / ${xpNeed(p.level).toLocaleString()}</span></div>
      <div class="sec">Attributes ${p.statPts ? `· <span style="color:var(--gold)">${p.statPts} to spend</span>` : ''}</div>
      ${row('str', 'Strength')}${row('dex', 'Dexterity')}${row('vit', 'Vitality')}${row('ene', 'Energy')}
      <div class="sec">Combat</div>
      <div class="kv"><span>Damage</span><span>${S.dmg[0]}-${S.dmg[1]}${S.fire[1] ? ` +${S.fire[0]}-${S.fire[1]} fire` : ''}${S.cold[1] ? ` +${S.cold[0]}-${S.cold[1]} cold` : ''}${S.light[1] ? ` +${S.light[0]}-${S.light[1]} lightning` : ''}</span>
      <span>Attack rating</span><span>${S.ar}</span><span>Chance to hit</span><span>${hcTxt}</span><span>Defense</span><span>${S.def}</span><span>Block</span><span>${Math.round(S.block)}%</span>
      <span>Life</span><span>${Math.ceil(p.life)} / ${S.maxLife}</span><span>Mana</span><span>${Math.floor(p.mana)} / ${S.maxMana}</span><span>Stamina</span><span>${Math.floor(p.stam)} / ${S.maxStam}</span>
      <span>Run / cast / attack speed</span><span>+${S.frw}% / +${S.fcr}% / +${S.ias}%</span><span>Life stolen</span><span>${S.leech}%</span><span>Magic find</span><span>${S.mf}%</span></div>
      <div class="sec">Resistances (cap 75%)</div>
      <div class="kv"><span class="res-f">Fire</span><span class="res-f">${S.res.fire}%</span><span class="res-c">Cold</span><span class="res-c">${S.res.cold}%</span><span class="res-l">Lightning</span><span class="res-l">${S.res.light}%</span><span class="res-p">Poison</span><span class="res-p">${S.res.pois}%</span></div>
      <div class="g" style="font-size:12px;color:var(--dim);margin-top:8px">Hit chance = 100 × AR/(AR+DR) × 2·Alvl/(Alvl+Dlvl), clamped to 5-95%. Strength adds 1% damage per point, Dexterity 5 attack rating and ¼ defense, Vitality ${C.lifeVit} life, Energy ${C.manaEne} mana.</div>`;
    el.querySelector('[data-close]').onclick = () => this.close('char');
    el.querySelectorAll('.plus').forEach(b => b.onclick = () => { if (!p.statPts) return; p.attr[b.dataset.s]++; p.statPts--; recalc(p); AudioSys.play('click'); this.dirty = true; });
  },
  // ---- skills ----
  canLearn(id) { const p = G.player, S = SKILLS[id]; return p.skillPts > 0 && p.level >= S.req && (p.skills[id] || 0) < 20 && (!S.pre || p.skills[S.pre] > 0); },
  renderSkills() {
    const p = G.player, C = CLASSES[p.cls], el = $('#pSkill');
    const cols = [0, 1, 2].map(b => { const sk = Object.entries(SKILLS).filter(([, s]) => s.cls === p.cls && s.branch === b).sort((a, c) => a[1].row - c[1].row);
      return `<div class="branch"><div class="bn">${C.branches[b]}</div>${sk.map(([id, s], i) => `${i ? '<div class="arrow" style="top:' + (30 + 54 + 26 + (i - 1) * 80 + 4) + 'px;height:' + 18 + 'px"></div>' : ''}<div class="snode ${p.skills[id] ? '' : (this.canLearn(id) ? 'can' : 'lock')}" data-sk="${id}" style="background-image:url('${skillIconURL(id)}')"><span class="rq">lvl ${s.req}${s.type === 'passive' ? ' · passive' : ''}</span><span class="lv">${p.skills[id] || 0}${S_ALL(p) && p.skills[id] ? '<b style="color:var(--magic)">+' + S_ALL(p) + '</b>' : ''}</span></div>`).join('')}</div>`; }).join('');
    el.innerHTML = `<button class="x" data-close>×</button><h2>Skills</h2><div class="pts">${p.skillPts} skill point${p.skillPts === 1 ? '' : 's'} remaining</div><div class="tree">${cols}</div><div class="g" style="font-size:12px;color:var(--dim);margin-top:10px">Click a glowing skill to spend a point. Bind actives by clicking the skill icons on the bar, or hover a skill there and press F1-F8.</div>`;
    el.querySelector('[data-close]').onclick = () => this.close('skill');
    el.querySelectorAll('.snode').forEach(n => { const id = n.dataset.sk;
      n.onclick = e => { if (TOUCH.on && TOUCH.isTouchEv() && this.tapNode !== id) { this.tapNode = id; const r = vrect(n); this.showTip(skillTipHTML(id, true) + (this.canLearn(id) ? '<div class="pr">Tap again to learn</div>' : ''), { vx: r.right, vy: r.top }); return; } this.tapNode = null; if (!this.canLearn(id)) { AudioSys.play('error'); return; } p.skills[id] = (p.skills[id] || 0) + 1; p.skillPts--; recalc(p); AudioSys.play('level', 0.4);
        if (SKILLS[id].type === 'active' && p.skills[id] === 1) { if (p.binds.R === 'attack' || !p.skills[p.binds.R]) p.binds.R = id; const free = [1, 2, 3, 4, 5, 6, 7, 8].find(k => !p.binds.F[k]); if (free) p.binds.F[free] = id; }
        this.dirty = true; };
      n.onmousemove = e => this.showTip(skillTipHTML(id, true), e); n.onmouseleave = () => this.hideTip(); });
  },
  skillPick(side) {
    const p = G.player, el = $('#skpick'); const list = ['attack', ...Object.keys(SKILLS).filter(id => SKILLS[id].cls === p.cls && SKILLS[id].type === 'active' && p.skills[id])];
    const fk = id => Object.entries(p.binds.F).filter(([, v]) => v === id).map(([k]) => 'F' + k).join(' ');
    el.innerHTML = list.map(id => `<div class="s" data-id="${id}" style="background-image:url('${skillIconURL(id)}')"><span>${fk(id)}</span></div>`).join('') + `<div class="hint">Click to set the ${side === 'L' ? 'left' : 'right'} skill. Hover and press F1-F8 to bind a hotkey.</div>`;
    const anchor = vrect($(side === 'L' ? '#skL' : '#skR')); el.hidden = false; const r = vrect(el); el.style.left = clamp(anchor.left + anchor.width / 2 - r.width / 2, 8, VW() - r.width - 8) + 'px'; el.style.top = (anchor.top - r.height - 10) + 'px';
    el.querySelectorAll('.s').forEach(s => { s.onmousedown = e => { e.stopPropagation(); p.binds[side] = s.dataset.id; el.hidden = true; AudioSys.play('click'); this.hideTip(); }; s.onmouseenter = e => { this.pickHover = s.dataset.id; this.showTip(skillTipHTML(s.dataset.id), e); }; s.onmouseleave = () => { this.pickHover = null; this.hideTip(); }; });
  },
  renderQuest() { const p = G.player, el = $('#pQuest'); el.innerHTML = `<button class="x" data-close>×</button><h2>Quests</h2>` + QUESTS.map(q => { const s = p.quests[q.id]; if (!s) return `<div class="quest"><h3>${esc(q.name)}</h3><p>Speak with ${esc(q.giver)} in ${q.act === 4 ? 'Emberfall' : q.act === 3 ? 'Stillhold' : q.act === 2 ? 'Saltreach' : 'Cinderwatch'}.</p></div>`; return `<div class="quest ${s === 3 ? 'done' : ''}"><h3>${esc(q.name)}${s === 3 ? ' · complete' : ''}</h3><p>${esc(q.desc[Math.min(2, s - 1)])}</p>${s < 3 ? `<p style="color:var(--gold2);margin-top:4px">Reward: ${esc(q.reward)}</p>` : ''}</div>`; }).join('') + journalHTML(); el.querySelector('[data-close]').onclick = () => this.close('quest'); bindJournal(el); },
  renderRift() { const p = G.player, el = $('#pWay'), top = Math.min(30, (p.riftMax || 0) + 1);
    let h = `<button class="x" data-close>×</button><h2>The Hollow Rift</h2><p style="font-size:13px;color:var(--dim);margin:0 0 8px">A wound in the world, left where Vharra's roots tore through. Each tier is a fresh dungeon. Slay enough of its dwellers to draw out the Rift Guardian, then claim its hoard. Sealing a tier opens the next.</p><div style="font-size:13px;margin-bottom:6px">Highest tier sealed: <b style="color:#d070ff">${p.riftMax || 0}</b></div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px">`;
    for (let t = 1; t <= top; t++) h += `<button class="btn" data-t="${t}" style="padding:6px 0;${t === top ? 'border-color:#9a40ff;color:#e0c0ff' : ''}">${t}</button>`;
    h += `</div><div class="g" style="font-size:12px;color:var(--dim);margin-top:8px">Foe level: ${8 + 2 * top}+ at tier ${top}${p.difficulty ? `, plus ${DIFFS[p.difficulty].lvl} from ${DIFFS[p.difficulty].name}` : ''}. Higher tiers add more rift modifiers and better loot.</div>`;
    const board = riftBoard(); h += `<h2 style="margin-top:12px;font-size:15px">Fastest rifts</h2>` + (board.length ? `<table style="width:100%;font-size:12px;border-collapse:collapse">${board.slice(0, 10).map((r, i) => `<tr style="border-bottom:1px solid #2a2116"><td style="color:var(--dim)">${i + 1}</td><td>${esc(r.n)} <span style="color:var(--dim)">${esc(r.c)} ${r.l}</span></td><td style="color:${DIFFS[r.d].col}">T${r.t}${r.d ? ' ' + DIFFS[r.d].name[0] : ''}</td><td style="text-align:right;color:#d070ff">${fmtTime(r.s)}</td></tr>`).join('')}</table>` : '<div style="font-size:12px;color:var(--dim)">No rift sealed yet. Your times on this device show here.</div>') + (Object.keys(p.riftBest || {}).length ? `<div style="font-size:12px;color:var(--dim);margin-top:6px">Your bests: ${Object.entries(p.riftBest).map(([t, s]) => `T${t} ${fmtTime(s)}`).join(' · ')}</div>` : '');
    el.innerHTML = h; el.querySelector('[data-close]').onclick = () => this.close('way'); el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { this.close('way'); startRift(+b.dataset.t); }); },
  renderWay() { if (this.wayMode === 'rift') return this.renderRift(); const p = G.player, el = $('#pWay'); el.innerHTML = `<button class="x" data-close>×</button><h2>Wayshrines</h2>` + WAYPOINTS.filter(id => (ZONES[id].act || 1) === 1 || p.wps.includes(homeOf(id))).map(id => `<button class="btn wp ${p.wps.includes(id) ? '' : 'off'}" data-w="${id}">${ZONES[id].act ? '<small style="color:var(--dim)">' + ['', '', 'II', 'III', 'IV'][ZONES[id].act] + ' · </small>' : ''}${esc(ZONES[id].name)}${id === 'oss2' ? ', second depth' : id === 'glass2' ? ', lower vault' : id === 'cloister2' ? ', lower cloister' : id === 'forge2' ? ', lower forge' : ''}${G.zone.id === id ? ' · you are here' : ''}</button>`).join('') + `<div class="g" style="font-size:12px;color:var(--dim)">Touch a wayshrine to attune it.</div>` + (ZONES[G.zone.id].safe && (p.maxDiff || 0) > 0 ? `<h2 style="margin-top:12px">Difficulty</h2>` + DIFFS.slice(0, (p.maxDiff || 0) + 1).map((D, i) => `<button class="btn" data-d="${i}" style="color:${D.col};${i === (p.difficulty || 0) ? 'border-color:' + D.col : ''}">${esc(D.name)}${i === (p.difficulty || 0) ? ' · current' : ''}</button><div style="font-size:12px;color:var(--dim);margin:-2px 0 6px">${esc(D.desc)}</div>`).join('') : '');
    el.querySelector('[data-close]').onclick = () => this.close('way'); el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const id = b.dataset.w; this.close('way'); if (id !== G.zone.id) { AudioSys.play('tele'); changeZone(id, 'waypoint'); } }); el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { this.close('way'); setDifficulty(+b.dataset.d); }); },
  renderHelp() { $('#pHelp').innerHTML = `<button class="x" data-close>×</button><h2>Controls</h2><div id="help">
    <b>Left-click</b> move, attack, talk, open or pick up (hold to keep going)<br><b>Shift + left-click</b> stand still and use the left skill toward the cursor<br><b>Right-click</b> use the right skill at the cursor<br>
    <b>F1-F8</b> switch the right skill (bind by hovering a skill in the picker)<br><b>1-4</b> drink from the belt · <b>P</b> read a Rift Scroll<br><b>Alt</b> show item names on the ground (click a name to pick up) · <b>Z</b> keep them on<br>
    <b>I</b> inventory · <b>C</b> character · <b>T</b> skills · <b>Q</b> quests · <b>Tab</b> map · <b>Alt</b> (hold) or <b>Z</b> show loot names · <b>Esc</b> close or menu · <b>Mouse wheel</b> zoom<br><b>On a phone</b>: drag the left stick to move, tap foes or the big button to strike, tap the round skill buttons to cast at the nearest foe, tap an item for its actions, pinch to zoom.<br><br>
    Your hero always runs. Read Rift Scrolls from the inventory to open a gate home. Drop runes and shards onto socketed gear; the right runes in the right order wake a runeword. Try Quel then Morr in a two-socket body armour.<br><br><b>Ashen Crucible</b> (beside the smith): combine three gems or runes, reroll magic and rare items, add sockets. <b>Captain</b>: hire a mercenary who levels with you. <b>Hollow Rift</b> (Cinderwatch, after Vharra): timed endless tiers with a Rift Guardian. Beat Vharra to open the caravan to <b>Saltreach</b> (Act II) at any wayshrine, beat the Glass Regent to reach <b>Stillhold</b> (Act III), and beat the Hollow King to unlock harder difficulties and the road to <b>Emberfall</b> (Act IV), where the Ashen Sovereign waits on the First Fire.<br><br><b>Charms</b> work from your bag. <b>Lore pages</b> fill your journal (Quest log) and grant bonuses at 3, 6, 9 and 12 pages. <b>Rift maps</b> open a themed rift with fixed modifiers. Wild zones hold <b>events</b>: caravans to defend, cursed altars and a wandering peddler. Three <b>Sigil Fragments</b>, one from each act boss, fuse in the Crucible into a Hollow Sigil that opens the way to a secret foe. Each class has a <b>class set</b> whose third piece changes a skill.<br><br><b>Menu</b>: graphics quality (Auto lowers the resolution when the game stutters), an FPS counter and a <b>loot filter</b> that hides plain or magic gear. Item tooltips compare against what you wear (▲ better, ▼ worse). The stash has three tabs. The Quest log lists <b>achievements</b>, which pay out gold. A <b>Hardcore</b> hero, chosen at creation, has one life only. Each town's <b>captain</b> posts bounties, and its healer runs <b>Games of Chance</b>: buy unknown gear that might be rare, set or unique. Mana potions are drunk automatically when you run low (Menu to turn off). On a phone held upright the game turns itself sideways (Menu to turn off).<br><br><b>Space</b> (or the ⤳ button on a phone) rolls out of harm's way. <b>Aspects</b> (Skills panel) bend each skill into a variant. Wardens fight with <b>Fury</b> built by striking, Bonebinders with <b>Essence</b> drawn from the dying. Red <b>health globes</b> drop from foes. After level 30 experience earns <b>Paragon</b> points (Character panel). Every unique has a <b>legendary power</b>; burn one with a rune in the Crucible to keep its echo. The smith's <b>Artisan's Bench</b> salvages, forges, enchants and transmogs. <b>Torment</b> 1-10 (town wayshrine, Blackfire). <b>Wandering rifts</b> earn the Rift Keys that open timed tiers. Golden <b>Hoardlings</b> flee with treasure. A <b>Seasonal hero</b> follows a journey for a pet coat.</div>`; $('#pHelp [data-close]').onclick = () => this.close('help'); },
  // ---- ground labels ----
  updateLootLabels() {
    const show = G.showLabels || G.keepLabels; const lbl = $('#labels'), seen = new Set(); const p = G.player;
    if (show) { const placed = []; const loot = G.zone.loot.filter(L => !L.hidden && L.t >= L.flight && Math.abs(L.x - p.x) < 22 && Math.abs(L.z - p.z) < 22).sort((a, b) => b.z - a.z);
      for (const L of loot) { let el = this.lootLbls.get(L); if (!el) { el = document.createElement('div'); el.className = 'lbl'; el.textContent = L.gold ? `${L.gold} Gold` : itemName(L.it); el.style.color = L.gold ? '#e8e0d0' : itemColor(L.it);
          el.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); if (G.held) return; G.player.cmd = { type: 'pickup', target: L }; }); lbl.appendChild(el); this.lootLbls.set(L, el); }
        const v = this.toScreen(L.x, 0.4, L.z); if (!v) continue; let y = v[1]; const w = el.offsetWidth || 80; for (let k = 0; k < 8; k++) { const hit = placed.find(q => Math.abs(q[0] - v[0]) < (q[2] + w) / 2 && Math.abs(q[1] - y) < 19); if (!hit) break; y = hit[1] - 20; } placed.push([v[0], y, w]); el.style.left = v[0] + 'px'; el.style.top = y + 'px'; el.hidden = false; seen.add(L); } }
    for (const [L, el] of this.lootLbls) if (!seen.has(L)) { if (!G.zone.loot.includes(L)) { el.remove(); this.lootLbls.delete(L); } else el.hidden = true; }
  },
  // ---- automap ----
  drawMap() {
    const c = this.amc, z = G.zone, p = G.player; const cv = this.am; if (cv.hidden) cv.hidden = false;
    if (cv.width !== VW() || cv.height !== VH()) { cv.width = VW(); cv.height = VH(); }
    c.clearRect(0, 0, cv.width, cv.height); const S = 7; c.save(); c.translate(cv.width / 2, cv.height / 2 - 40); c.scale(1, 0.5); c.rotate(Math.PI / 4); c.translate(-p.x / T * S, -p.z / T * S);
    c.strokeStyle = 'rgba(200,180,130,.75)'; c.lineWidth = 2; c.beginPath(); const W = z.W;
    for (let y = 0; y < z.H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!z.explored[i] || z.grid[i] !== 1) continue; const X = x * S, Y = y * S;
      if (!isWalk(z, x, y - 1)) { c.moveTo(X, Y); c.lineTo(X + S, Y); } if (!isWalk(z, x, y + 1)) { c.moveTo(X, Y + S); c.lineTo(X + S, Y + S); } if (!isWalk(z, x - 1, y)) { c.moveTo(X, Y); c.lineTo(X, Y + S); } if (!isWalk(z, x + 1, y)) { c.moveTo(X + S, Y); c.lineTo(X + S, Y + S); } }
    c.stroke(); if (z._lava) { c.fillStyle = 'rgba(255,90,20,.5)'; for (const i of z._lava) if (z.explored[i]) c.fillRect((i % W) * S, ((i / W) | 0) * S, S, S); }
    const mark = (wx, wz, col, r, sq) => { const tx = wt(wx), tz = wt(wz); if (!z.explored[tz * W + tx]) return; c.fillStyle = col; const X = wx / T * S, Y = wz / T * S; c.beginPath(); if (sq) c.rect(X - r, Y - r, r * 2, r * 2); else c.arc(X, Y, r, 0, TAU); c.fill(); };
    for (const o of z.objects) { const col = { waypoint: '#5a9aff', exit: '#f0d060', chest: '#c9a463', shrine: '#b08aff', portal: '#4aa0ff', stash: '#c9a463' }[o.k]; if (col && !(o.k === 'chest' && o.used)) mark(o.x, o.z, o.k === 'shrine' && o.used ? '#5a5650' : col, o.k === 'chest' ? 3 : 6, o.k !== 'portal'); }
    for (const n of z.npcs) mark(n.x, n.z, '#7ed17e', 4);
    for (const m of z.monsters) if (m.boss && !m.dead) mark(m.x, m.z, '#ff3030', 8);
    for (const s of G.summons) if (!s.dead) mark(s.x, s.z, '#9be39d', 3);
    c.fillStyle = '#ff4040'; c.beginPath(); c.arc(p.x / T * S, p.z / T * S, 5, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.restore();
    c.fillStyle = 'rgba(230,220,198,.85)'; c.font = '600 15px Cinzel, serif'; c.textAlign = 'right'; c.fillText(ZONES[z.id].name + ' · ' + ZONES[z.id].sub, cv.width - 20, 80);
  },
};
function S_ALL(p) { return p.S ? p.S.allSkills : 0; }
const V3 = new THREE.Vector3();
function itemTipHTML(it, ctx = {}) {
  const B = BASES[it.base], p = G.player, col = itemColor(it), r = itemReqs(it);
  let h = `<div class="n" style="color:${col}">${esc(itemName(it))}</div>`;
  if (it.rw || it.rarity === 'unique' || it.rarity === 'rare' || it.rarity === 'set') h += `<div style="color:${col}">${esc(B.name)}</div>`;
  if (it.rw) h += `<div class="rw">'${RUNEWORDS.find(x => x.id === it.rw).runes.map(k => RUNES[k].name).join('')}'</div>`;
  if (it.rune) { const R = RUNES[it.rune]; h += `<div class="g">Socket into gear to bind its power</div><div>Weapons: ${modLines(R.W).join(', ')}</div><div>Armour, helms and shields: ${modLines(R.A).join(', ')}</div>`; }
  if (it.shard) { const g = it.grade || 1; h += `<div class="g">Grade ${g} of 4. Three of a kind combine in the Ashen Crucible.</div><div>Weapons: ${modLines(shardMods(it.shard, g, 'W')).join(', ')}</div><div>Armour, helms and shields: ${modLines(shardMods(it.shard, g, 'A')).join(', ')}</div>`; }
  if (B.dmg) { const d = itemDmg(it); h += `<div>${B.twoH ? 'Two-hand' : 'One-hand'} damage: <span class="${d[0] !== it.dmg[0] ? 'm' : ''}">${d[0]} to ${d[1]}</span></div>`; }
  if (B.def) h += `<div>Defense: <span class="${itemDef(it) !== it.def ? 'm' : ''}">${itemDef(it)}</span></div>`;
  if (B.block) h += `<div>Chance to block: ${B.block}%</div>`;
  if (it.maxDur) h += `<div class="${it.dur === 0 ? 'r' : ''}">Durability: ${it.dur} of ${it.maxDur}</div>`;
  if (B.heal) h += `<div>Heals ${B.heal} life over 2 seconds</div>`; if (B.mana) h += `<div>Restores ${B.mana} mana over 2 seconds</div>`; if (B.rejuv) h += `<div>Instantly restores 35% of life and mana</div>`;
  if (it.gamble) h += `<div style="color:#c9a463">Unknown: could be magic, rare, set or unique. Buy it to find out.</div>`;
  if (B.slot === 'scroll') h += `<div>Opens a rift back to the nearest town</div>`; if (B.slot === 'key') h += `<div>Opens a locked chest</div>`; if (B.tip) h += B.tip(it);
  if (r.str) h += `<div class="${p && p.S.str < r.str ? 'r' : ''}">Required strength: ${r.str}</div>`; if (r.dex) h += `<div class="${p && p.S.dex < r.dex ? 'r' : ''}">Required dexterity: ${r.dex}</div>`;
  if (r.lvl > 1) h += `<div class="${p && p.level < r.lvl ? 'r' : ''}">Required level: ${r.lvl}</div>`;
  const ml = modLines({ ...it.mods, ...(it.rw ? RUNEWORDS.find(x => x.id === it.rw).mods : {}), ...(B.mods || {}) }); if (B.mods || Object.keys(it.mods).length || it.rw) { const all = {}; addMods(all, B.mods || {}); addMods(all, it.mods); if (it.rw) addMods(all, RUNEWORDS.find(x => x.id === it.rw).mods); h += modLines(all).map(l => `<div class="m">${esc(l)}</div>`).join(''); }
  if (it.socketed.length) { const sm = socketMods(it); h += modLines(sm).map(l => `<div class="m">${esc(l)}</div>`).join(''); }
  if (it.sockets) h += `<div class="g">Sockets (${it.socketed.length}/${it.sockets})${it.socketed.length ? ': ' + it.socketed.map(s => RUNES[s] ? RUNES[s].name : SHARDS[s.slice(6)].name).join(', ') : ''}</div>`;
  if (it.set) { const S = SETS[it.set], n = (G.player.setN || {})[it.set] || 0; h += `<div style="color:#4ee04e;margin-top:6px">${esc(S.name)} (${n}/${S.pieces.length} worn)</div>` + S.pieces.map(P => `<div style="color:${Object.values(G.player.equip).some(e => e && e.set === it.set && e.name === P.name) ? '#4ee04e' : '#777'}">${esc(P.name)}</div>`).join('') + Object.entries(S.bonus).map(([k, m]) => `<div style="color:${n >= +k ? '#9aff9a' : '#666'}">${k} pieces: ${modLines(m).join(', ')}</div>`).join(''); }
  if (it.uniq) h += `<div class="lore">${esc(UNIQUES.find(u => u.id === it.uniq).lore)}</div>`;
  if (!ctx.noCmp) h += compareHTML(it);
  if (ctx.buy) h += `<div class="pr">Cost: ${ctx.buy} gold</div>`; if (ctx.sell) h += `<div class="pr">Sell value: ${ctx.sell} gold</div>`;
  return h;
}
function skillTipHTML(id, tree) {
  const p = G.player, S = SKILLS[id], l = p.skills[id] || 0, eff = skillLvl(p, id) || (id === 'attack' ? 1 : 0);
  let h = `<div class="n" style="color:var(--gold)">${esc(S.name)}</div>`;
  if (S.cls) h += `<div class="g">${CLASSES[S.cls].branches[S.branch]} · ${S.type} · required level ${S.req}${S.pre ? ' · needs ' + SKILLS[S.pre].name : ''}</div>`;
  h += `<div class="sdesc">${esc(S.desc(Math.max(1, eff)))}</div>`;
  if (S.type === 'active' && id !== 'attack') h += `<div class="m">Mana cost: ${Math.ceil(S.mana(Math.max(1, eff)))}</div>`;
  if (tree && l < 20 && S.cls) h += `<div class="g" style="margin-top:6px">Next level: ${esc(S.desc(eff + 1))}</div>`;
  return h;
}
