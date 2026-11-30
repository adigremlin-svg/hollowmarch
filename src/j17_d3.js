// ===================== v8: ASPECTS, RESOURCES, GLOBES, PARAGON, LEGENDARY POWERS, ARTISAN, SEASONS, TORMENT, RIFT KEYS, EVADE, HOARDLINGS =====================
// All original names. Everything hooks in by wrapping existing functions, so the older files stay untouched.
const wrap = (f, w) => function (...a) { return w.call(this, f, ...a); };

// ---------- 1. skill aspects: each active skill can be bent into a variant ----------
const ASPECT_DEF = {
  thrift: { name: 'Thrifty', desc: 'Costs 40% less.' },
  empower: { name: 'Ruinous', desc: 'Deals 35% more damage, costs 25% more.' },
  conv_cold: { name: 'Rimebound', desc: 'All its damage turns to cold and chills hard.' },
  conv_fire: { name: 'Emberbound', desc: 'All its damage turns to fire and burns 15% hotter.' },
  conv_light: { name: 'Stormbound', desc: 'All its damage turns to lightning; hits often arc to a second foe.' },
  conv_pois: { name: 'Venombound', desc: 'All its damage turns to poison, 40% more over three seconds.' },
  restore: { name: 'Restoring', desc: 'Casting it heals 8% of your life.' },
  ward: { name: 'Warding', desc: 'Casting it cuts damage you take by 20% for 5 seconds.' },
};
const ASPECT_UNLOCK = [2, 5, 9, 14];
function hashStr(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function aspectsFor(id) {
  const S = SKILLS[id]; if (!S || S.type !== 'active' || !S.cls) return [];
  let dmg = false; try { dmg = /damage/i.test(S.desc(1)); } catch (e) { }
  if (!dmg) return ['thrift', 'restore', 'ward'];
  const els = ['cold', 'fire', 'light', 'pois'], h = hashStr(id), i = h % 4, j = (i + 1 + (h >>> 3) % 3) % 4;
  return ['thrift', 'empower', 'conv_' + els[i], 'conv_' + els[j]];
}
function aspectReq(id, k) { return Math.min(30, SKILLS[id].req + ASPECT_UNLOCK[k]); }
function aspectOf(p, id) { if (!p || !p.aspect || !p.aspect[id]) return null; const k = p.aspect[id] - 1, list = aspectsFor(id); return list[k] && p.level >= aspectReq(id, k) ? list[k] : null; }
G.asp = null;
function applyAsp(pkt) {
  const a = pkt.asp; if (!a) return pkt; const o = { ...pkt }; delete o.asp;
  if (a === 'empower') { for (const k of ['phys', 'fire', 'cold', 'light', 'magic', 'pois']) if (o[k]) o[k] *= 1.35; return o; }
  if (a.startsWith('conv_')) { const el = a.slice(5), tot = (o.phys || 0) + (o.fire || 0) + (o.cold || 0) + (o.light || 0) + (o.magic || 0); if (!tot) return o;
    const n = { melee: o.melee }; if (el === 'cold') { n.cold = tot; n.chill = 2.5; } else if (el === 'fire') n.fire = tot * 1.15; else if (el === 'light') { n.light = tot; n._arc = 1; } else { n.pois = tot * 1.4; n.phys = 1; } if (o.pois) n.pois = (n.pois || 0) + o.pois; return n; }
  return o;
}
castSkillEffect = wrap(castSkillEffect, function (orig, p, id, ...rest) {
  const prev = G.asp; const a = p === G.player ? aspectOf(p, id) : null; G.asp = a;
  if (a === 'restore') { p.life = Math.min(p.S.maxLife, p.life + p.S.maxLife * 0.08); FX.burst(p.x, 1.2, p.z, 0x9aff9a, 16, 2, { size: 0.3 }); }
  if (a === 'ward') { p.buffs.aspward = { until: G.time + 5 }; FX.ring(p.x, p.z, 0xd8c890, 1.6, 0.4); }
  try { return orig(p, id, ...rest); } finally { G.asp = prev; }
});
playerMeleeHit = wrap(playerMeleeHit, function (orig, t, skill) { const prev = G.asp; G.asp = skill && skill !== 'attack' ? aspectOf(G.player, skill) : null; try { return orig(t, skill); } finally { G.asp = prev; } });
later = wrap(later, function (orig, sec, fn) { const a = G.asp; return orig(sec, a ? () => { const pr = G.asp; G.asp = a; try { fn(); } finally { G.asp = pr; } } : fn); });
spawnProjectile = wrap(spawnProjectile, function (orig, o) { if (G.asp && o.team === 'p' && o.pkt) o = { ...o, pkt: { ...o.pkt, asp: G.asp } }; return orig(o); });
skillMana = wrap(skillMana, function (orig, id, p) { const v = orig(id, p), a = aspectOf(p, id); return a === 'thrift' ? Math.ceil(v * 0.6) : a === 'empower' ? Math.ceil(v * 1.25) : v; });
function aspectsHTML(p) {
  const list = Object.keys(p.skills).filter(id => p.skills[id] && aspectsFor(id).length); if (!list.length) return '';
  return `<h2 style="margin-top:12px;font-size:16px">Aspects</h2><div class="g" style="font-size:12px;color:var(--dim);margin-bottom:6px">Bend a learned skill into a variant. Variants open as you level; switching is free.</div>` + list.map(id => {
    const cur = p.aspect && p.aspect[id] || 0;
    return `<div class="asprow"><span class="an" style="background-image:url('${skillIconURL(id)}')"></span><b>${esc(SKILLS[id].name)}</b><div class="aspb">${aspectsFor(id).map((a, k) => { const lv = aspectReq(id, k), ok = p.level >= lv; return `<button class="btn${cur === k + 1 ? ' on' : ''}" data-asp="${id}:${k + 1}" ${ok ? '' : 'disabled'} title="${esc(ASPECT_DEF[a].desc)}">${esc(ASPECT_DEF[a].name)}${ok ? '' : ` · ${lv}`}</button>`; }).join('')}</div>${cur ? `<div class="g" style="font-size:12px;color:#c9a463">${esc(ASPECT_DEF[aspectsFor(id)[cur - 1]].desc)}</div>` : ''}</div>`; }).join('');
}
function bindAspects(el, U) { el.querySelectorAll('[data-asp]').forEach(b => b.onclick = () => { const [id, k] = b.dataset.asp.split(':'); const p = G.player; p.aspect = p.aspect || {}; p.aspect[id] = p.aspect[id] === +k ? 0 : +k; AudioSys.play('click'); U.renderSkills(); }); }
UI.renderSkills = wrap(UI.renderSkills, function (orig) { orig.call(this); const el = $('#pSkill'); el.insertAdjacentHTML('beforeend', aspectsHTML(G.player)); bindAspects(el, this); });

// ---------- 2. class resources ----------
const RES = { warden: { name: 'Fury', col: ['#ff7a2a', '#8a2a0a', '#280802'] }, bonebinder: { name: 'Essence', col: ['#5affc0', '#0a6a4a', '#022818'] } };
function resInfo(p) { return RES[p.cls] || { name: 'Mana', col: ['#4a7aff', '#0a1a8a', '#020628'] }; }
function gainRes(p, v) { if (!RES[p.cls] || p.dead) return; p.mana = Math.min(p.S.maxMana, p.mana + v); p.lastCombat = G.time; }

// ---------- 4. paragon ----------
const PARAGON = { might: ['Might', '+1% damage'], vigor: ['Vigor', '+1% life'], insight: ['Insight', '+2% magic find and gold found'], celerity: ['Celerity', '+1% attack and cast speed'], ward: ['Warding', '+1 to all resistances'] };
function paragonNeed(n) { return Math.round(xpNeed(30) * 0.45 * (1 + 0.06 * n)); }
gainXP = wrap(gainXP, function (orig, v) {
  const p = G.player; if (p.level < 30) return orig(v);
  p.pxp = (p.pxp || 0) + v; p.paragon = p.paragon || 0; let up = 0;
  while (p.pxp >= paragonNeed(p.paragon)) { p.pxp -= paragonNeed(p.paragon); p.paragon++; up++; }
  if (up) { AudioSys.play('level', 0.6); FX.burst(p.x, 1.5, p.z, 0xa0c8ff, 60, 4, { size: 0.4 }); toast(`Paragon ${p.paragon}! Spend the point in the Character panel.`, '#a0c8ff'); UI.dirty = true; }
});
function paragonFree(p) { const a = p.ppa || {}; return (p.paragon || 0) - Object.values(a).reduce((s, v) => s + v, 0); }
function paragonHTML(p) {
  if (p.level < 30 && !p.paragon) return `<div class="g" style="font-size:12px;color:var(--dim);margin-top:10px">Paragon levels begin at level 30.</div>`;
  const a = p.ppa || {}, free = paragonFree(p), need = paragonNeed(p.paragon || 0);
  return `<h2 style="margin-top:12px;font-size:16px">Paragon ${p.paragon || 0}</h2><div style="height:6px;background:#1a1410;margin:2px 0 6px"><i style="display:block;height:100%;width:${Math.min(100, 100 * (p.pxp || 0) / need)}%;background:linear-gradient(90deg,#4a6aff,#a0c8ff)"></i></div><div class="g" style="font-size:12px;color:${free ? '#a0c8ff' : 'var(--dim)'}">${free} point${free === 1 ? '' : 's'} to spend</div>` +
    Object.entries(PARAGON).map(([k, [n, d]]) => `<div class="prow"><span><b>${n}</b> ${a[k] || 0} <span style="color:var(--dim)">(${d} each)</span></span><button class="btn" data-pp="${k}" ${free && !(k === 'ward' && (a[k] || 0) >= 50) ? '' : 'disabled'}>+</button></div>`).join('');
}
UI.renderChar = wrap(UI.renderChar, function (orig) { orig.call(this); const el = $('#pChar'), p = G.player; el.insertAdjacentHTML('beforeend', paragonHTML(p)); el.querySelectorAll('[data-pp]').forEach(b => b.onclick = () => { if (paragonFree(p) <= 0) return; p.ppa = p.ppa || {}; p.ppa[b.dataset.pp] = (p.ppa[b.dataset.pp] || 0) + 1; AudioSys.play('click'); recalc(p); this.renderChar(); }); });

// ---------- 5. legendary powers ----------
const LP = {
  emberwake: 'Slain foes burst into flame, burning those around them.',
  frostheart: '10% chance on hit to freeze the target solid for 1.5 seconds.',
  stormcall: '15% chance on hit to arc lightning to three nearby foes.',
  bloodpact: 'Every kill restores 3% of your life.',
  thornmail: 'Melee attackers take half of the damage they deal you.',
  wardstone: 'Falling below 35% life wraps you in a ward that absorbs a third of your life (30 second cooldown).',
  spectral: 'While you fight, a spectral blade strikes the nearest foe every 2 seconds.',
  starfall: '6% chance on hit to call down a burning star.',
};
const LP_KEYS = Object.keys(LP);
UNIQUES.forEach((u, i) => { if (!u.power) u.power = LP_KEYS[(i * 3 + 1) % LP_KEYS.length]; });
function lpActive(p) { const s = new Set(); for (const k of EQ_SLOTS) { const it = p.equip[k]; if (it && it.uniq) { const u = UNIQUES.find(x => x.id === it.uniq); if (u && u.power && meetsReqRaw(it, p)) s.add(u.power); } } (p.powerSel || []).forEach(k => s.add(k)); if (p.season && seasonTheme(p) === 'embers') s.add('emberwake_s'); return s; }
itemTipHTML = wrap(itemTipHTML, function (orig, it, ctx) { let h = orig(it, ctx); if (it && it.uniq) { const u = UNIQUES.find(x => x.id === it.uniq); if (u && u.power) h += `<div class="lp">✦ ${esc(LP[u.power])}</div>`; } if (it && it.look) h += `<div class="g" style="font-size:12px">Transmogrified to look like ${esc(BASES[it.look].name)}</div>`; return h; });
function weaponAvg(p) { return (p.S.dmg[0] + p.S.dmg[1]) / 2 * (1 + (p.S.edPct || 0) / 100); }
let lpBusy = false;
function lpOnHit(m) {
  const p = G.player, L = p.lp; if (!L || lpBusy || m.dead && !L.has('emberwake')) return; lpBusy = true;
  try {
    if (L.has('frostheart') && !m.dead && chance(0.1)) { m.status.stun = Math.max(m.status.stun, m.boss ? 0.4 : 1.5); m.status.chill = Math.max(m.status.chill, 3); FX.burst(m.x, 1, m.z, 0xbfe8ff, 20, 3, { size: 0.35 }); }
    if (L.has('stormcall') && chance(0.15)) { let n = 0; for (const o of G.zone.monsters) { if (o === m || o.dead || Math.hypot(o.x - m.x, o.z - m.z) > 6) continue; damageMonster(o, { light: Math.round(weaponAvg(p) * 0.8) }, p); for (let i = 0; i < 10; i++) { const k = i / 10; FX.add.emit(lerp(m.x, o.x, k), 1.2 + rnd(-.2, .2), lerp(m.z, o.z, k), 0, 0, 0, 0xffee66, 0.3, 0.25); } if (++n >= 3) break; } if (n) AudioSys.play('zap', 0.5); }
    if (L.has('starfall') && chance(0.06)) { const x = m.x, z = m.z, zone = G.zone, dmg = Math.round(weaponAvg(p) * 3); FX.telegraph(x, z, 2.5, 0.7, 0xff8a30, () => { if (G.zone !== zone) return; FX.burst(x, 1, z, 0xff9a40, 70, 7, { size: 0.5 }); FX.ring(x, z, 0xff6a20, 2.5, 0.4); AudioSys.play('boom', 0.7, x, z); lpBusy = true; try { for (const o of G.zone.monsters) if (!o.dead && Math.hypot(o.x - x, o.z - z) < 2.5 + o.rad) damageMonster(o, { fire: dmg }, p); } finally { lpBusy = false; } }); }
  } finally { lpBusy = false; }
}
function lpOnKill(m) {
  const p = G.player, L = p.lp; if (!L) return;
  if (L.has('bloodpact')) p.life = Math.min(p.S.maxLife, p.life + p.S.maxLife * 0.03);
  if ((L.has('emberwake') || L.has('emberwake_s')) && !lpBusy) { lpBusy = true; try { FX.burst(m.x, 1, m.z, 0xff7a20, 35, 5, { size: 0.4 }); FX.ring(m.x, m.z, 0xff6a20, 3, 0.35); const d = Math.round(weaponAvg(p) * 0.9 + m.maxLife * 0.1); for (const o of G.zone.monsters) if (!o.dead && o !== m && Math.hypot(o.x - m.x, o.z - m.z) < 3 + o.rad) damageMonster(o, { fire: d }, p); } finally { lpBusy = false; } }
}
let spectralT = 0;
function lpTick(dt) {
  const p = G.player; if (!p.lp || !p.lp.has('spectral') || p.dead) return; spectralT -= dt; if (spectralT > 0) return; spectralT = 2;
  if (!p.lastCombat || G.time - p.lastCombat > 4) return; let best = null, bd = 10; for (const m of G.zone.monsters) { if (m.dead || m.ally) continue; const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd) { bd = d; best = m; } } if (!best) return;
  const dx = (best.x - p.x) / bd, dz = (best.z - p.z) / bd; spawnProjectile({ kind: 'bonelance', team: 'p', owner: p, x: p.x + dx * 0.6, z: p.z + dz * 0.6, dx, dz, speed: 20, life: 0.9, pierce: true, pkt: { magic: Math.round(weaponAvg(p) * 1.4) } });
}
// extraction in the Crucible: a unique item + any rune burns the item and keeps its power
extraTransmute = wrap(extraTransmute, function (orig, its, done) {
  if (its.length === 2) { const u = its.find(i => i.uniq), r = its.find(i => i.rune); if (u && r) { const U = UNIQUES.find(x => x.id === u.uniq); const p = G.player; p.powers = p.powers || []; if (U && U.power) { if (!p.powers.includes(U.power)) p.powers.push(U.power); toast(`The Crucible keeps the echo of ${U.name}: ${LP[U.power]}`, '#ff9a3a'); AudioSys.play('quest'); UI.dirty = true; return done([]); } } }
  return orig(its, done);
});
RECIPES.push({ name: 'A unique item + any rune → keeps its legendary power as an echo (wear up to 2 echoes)' });
UI.renderCube = wrap(UI.renderCube, function (orig) { orig.call(this); const p = G.player, el = $('#pCube'); const pw = p.powers || []; if (!pw.length) return; const sel = p.powerSel || [];
  el.insertAdjacentHTML('beforeend', `<h2 style="margin-top:10px;font-size:15px">Echoed powers (${sel.length}/2 worn)</h2>` + pw.map(k => `<button class="btn echo${sel.includes(k) ? ' on' : ''}" data-echo="${k}" style="display:block;width:100%;text-align:left;font-size:12px;margin:3px 0">${sel.includes(k) ? '✦ ' : ''}${esc(LP[k])}</button>`).join(''));
  el.querySelectorAll('[data-echo]').forEach(b => b.onclick = () => { const k = b.dataset.echo; let s = p.powerSel || []; s = s.includes(k) ? s.filter(x => x !== k) : [...s, k].slice(-2); p.powerSel = s; recalc(p); AudioSys.play('click'); this.renderCube(); }); });

// ---------- recalc: resources, paragon, powers, torment, season ----------
recalc = wrap(recalc, function (orig, p) {
  orig(p); const S = p.S; if (!S) return;
  const a = p.ppa || {};
  if (a.might) { S.dmg = [Math.round(S.dmg[0] * (1 + a.might / 100)), Math.round(S.dmg[1] * (1 + a.might / 100))]; }
  if (a.vigor) { S.maxLife = Math.round(S.maxLife * (1 + a.vigor / 100)); }
  if (a.insight) { S.mf += 2 * a.insight; S.gf += 2 * a.insight; }
  if (a.celerity) { S.ias += a.celerity; S.fcr += a.celerity; }
  if (a.ward && S.res) for (const k in S.res) S.res[k] = Math.min(75, S.res[k] + a.ward);
  const T = p.difficulty === 2 ? (p.torment || 0) : 0; if (T) { S.mf += 30 * T; S.gf += 20 * T; }
  if (RES[p.cls]) { S.maxMana = 100 + 2 * (p.level - 1); S.manaRegen = p.cls === 'warden' ? 0 : 0.4; }
  p.lp = lpActive(p);
  p.life = Math.min(p.life, S.maxLife); p.mana = Math.min(p.mana, S.maxMana);
});

// ---------- 3. health globes ----------
function spawnGlobe(x, z) { const zone = G.zone; if (!zone) return; const g = new THREE.Group(); mk(geo('globe', () => new THREE.IcosahedronGeometry(0.22, 2)), M('globeM', { color: '#ff3040', emissive: '#c00010', ei: 2.2, rough: 0.2 }), g); glowSprite(0xff2030, 1.4, g).material.opacity = 0.7;
  const X = x + rnd(-0.8, 0.8), Z = z + rnd(-0.8, 0.8); g.position.set(X, 0.5, Z); zone.group.add(g); (zone.globes || (zone.globes = [])).push({ x: X, z: Z, mesh: g, t: 0 }); }
function updateGlobes(dt) {
  const z = G.zone, p = G.player; if (!z || !z.globes || !z.globes.length || p.dead) return; const tides = p.season && seasonTheme(p) === 'tides';
  for (let i = z.globes.length - 1; i >= 0; i--) { const o = z.globes[i]; o.t += dt; o.mesh.position.y = 0.5 + Math.sin(o.t * 3) * 0.1; o.mesh.rotation.y += dt * 2;
    const d = Math.hypot(o.x - p.x, o.z - p.z);
    if (d < (tides ? 3 : 1.4)) { const h = p.S.maxLife * (tides ? 0.4 : 0.2); p.life = Math.min(p.S.maxLife, p.life + h); for (const s of G.summons) if (!s.dead) s.life = Math.min(s.maxLife, s.life + s.maxLife * 0.2); UI.floatText(p.x, 2.4, p.z, '+' + Math.round(h), '#7aff7a'); AudioSys.play('potion', 0.6); FX.burst(o.x, 0.6, o.z, 0xff4050, 20, 2.5, { size: 0.3 }); z.group.remove(o.mesh); z.globes.splice(i, 1); }
    else if (o.t > 90) { z.group.remove(o.mesh); z.globes.splice(i, 1); } }
}

// ---------- 11. hoardlings (treasure goblins) ----------
Object.assign(MONSTERS, { hoardling: { name: 'Hoardling', type: 'Demon', model: 'hoardling', life: 30, dmg: [0, 0], ar: 1, def: 20, spd: 5.4, xp: 60, range: 0.5, cd: 9, style: 'slash', res: { fire: 10, cold: 10, light: 10 }, ai: 'melee', rad: 0.4 } });
Object.assign(MODEL_PRESETS, { hoardling: { scale: 0.7, bulk: 1.3, skin: '#7a8a3a', head: 'horns', hunch: 0.8, eyes: '#ffe040', bareArms: true, cloth: '#5a3a1a', cloth2: '#c9a463', armLen: 1.3, claws: true, quiver: false, crystals: '#ffd040' } });
function maybeHoardling(z) {
  if (z._gob || ZONES[z.id].safe || z.id === 'vault' || ['apex', 'throne', 'sanctum', 'chapel', 'pyre'].includes(z.id)) return; z._gob = 1;
  if (!chance(z.id === 'rift' ? 0.25 : 0.12)) return; const p = G.player; const far = z.monsters.filter(m => !m.dead && Math.hypot(m.x - p.x, m.z - p.z) > 20 && Math.hypot(m.x - p.x, m.z - p.z) < 60); if (!far.length) return;
  const at = pick(far); const lv = (ZONES[z.id].mlvl || [5, 5])[1] + (DIFFS[p.difficulty || 0] || DIFFS[0]).lvl; const m = spawnMonster(z, 'hoardling', at.x + 1, at.z, lv, { name: pick(['Glimmerfinch', 'Purse-Snatch', 'Old Jingle', 'Copperwhisk', 'Sackwretch']) + ' the Hoardling' });
  m.maxLife = m.life = Math.round(m.maxLife * 3); m.gob = { fear: 0 }; const gs = glowSprite(0xffd040, 1.6, m.mesh, 0.8); gs.material.opacity = 0.3;
  later(2, () => { if (G.zone === z && !m.dead) toast('You hear coins jingling somewhere nearby...', '#ffd040'); });
}
function updateHoardlings(dt) {
  const z = G.zone, p = G.player; if (!z) return;
  for (const m of z.monsters) { if (!m.gob || m.dead) continue; const G_ = m.gob; m.state = 'idle'; m.aggro = 0; m.cd = 9; m.busy = 0;
    const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz) || 1;
    if (m.life < m.maxLife || d < 9) G_.fear += dt; if (!G_.fear) continue;
    if (Math.random() < dt * 8) FX.add.emit(m.x + rnd(-.2, .2), 0.4, m.z + rnd(-.2, .2), rnd(-1, 1), rnd(1, 2), rnd(-1, 1), 0xffd040, 0.18, 0.6, 6);
    if (G_.fear > 14) { m.dead = true; m.escaped = true; m.mesh.visible = false; FX.burst(m.x, 1, m.z, 0xffd040, 60, 5, { size: 0.4 }); FX.ring(m.x, m.z, 0xffd040, 2, 0.5); AudioSys.play('portal'); toast(`${m.name} slipped away through a golden rift!`, '#ffd040'); continue; }
    const base = Math.atan2(dz, dx), sp = m.spd * (m.status.chill > 0 ? 0.6 : 1) * dt; let moved = false;
    for (const off of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) { const a = base + off + Math.sin(G.time * 2 + m.x) * 0.3, mx = Math.cos(a) * sp, mz = Math.sin(a) * sp; if (circleFree(m.x + mx, m.z + mz, m.rad) && walkW(m.x + mx, m.z + mz)) { m.x += mx; m.z += mz; m.rot = Math.atan2(mx, mz); moved = true; break; } }
    m.anim.state = moved ? 'run' : 'idle'; if (m.mesh.visible) { m.mesh.position.set(m.x, 0, m.z); m.mesh.rotation.y = m.rot; }
  }
}
function hoardlingLoot(m) {
  const lv = m.lvl + 2, x = m.x, z = m.z; AudioSys.play('gold'); toast(`${m.name} bursts open in a shower of treasure!`, '#ffd040'); FX.burst(x, 1.2, z, 0xffd040, 120, 7, { size: 0.45 });
  for (let i = 0; i < 9; i++) later(i * 0.07, () => { if (G.zone) spawnLoot(null, x, z, Math.round(lv * irnd(60, 140)), 1.5); });
  const items = [genGear(lv, 300, chance(0.18) ? 'unique' : 'rare'), genGear(lv, 300, 'rare'), genGear(lv, 200), genGear(lv, 200), chance(0.5) ? makeCharm(null, lv) : makeRune(pick(RUNE_ORDER.filter(k => RUNES[k].lvl <= lv + 2)))];
  items.forEach((it, i) => later(0.6 + i * 0.12, () => { if (G.zone) spawnLoot(it, x, z, 0, 1.5); }));
}

// ---------- kills, hits and damage taken ----------
killMonster = wrap(killMonster, function (orig, m, src) {
  const p = G.player, wasRift = G.rift && G.rift.wander && m.tag === 'guardian', rm = p.riftMax, rb = JSON.stringify(p.riftBest || {});
  orig(m, src);
  if (m.ally || m.thrall) return;
  if (wasRift) { p.riftMax = rm; p.riftBest = JSON.parse(rb); p.riftKeys = (p.riftKeys || 0) + 1; later(1.2, () => toast('The wandering rift yields a Rift Key. Keys open the timed tiers of the Hollow Rift.', '#d070ff')); }
  const tides = p.season && seasonTheme(p) === 'tides', k = tides ? 2 : 1;
  if (m.boss) { for (let i = 0; i < 3; i++) spawnGlobe(m.x, m.z); } else if (chance((m.unique ? 1 : m.champ ? 0.5 : 0.1) * k)) spawnGlobe(m.x, m.z);
  if (m.kind === 'hoardling') hoardlingLoot(m);
  const T = p.difficulty === 2 ? (p.torment || 0) : 0; if (T && chance(0.004 * T * (m.champ || m.unique ? 4 : 1))) spawnLoot(genGear(m.lvl + 1, 300, 'unique'), m.x, m.z, 0, 1);
  if (p.cls === 'bonebinder' && Math.hypot(m.x - p.x, m.z - p.z) < 14) gainRes(p, 6);
  lpOnKill(m);
});
damageMonster = wrap(damageMonster, function (orig, m, pkt, src) {
  const p = G.player; const arc = pkt && pkt.asp === 'conv_light'; if (pkt && pkt.asp) pkt = applyAsp(pkt); else if (G.asp && src === p && pkt && !pkt._done) pkt = applyAsp({ ...pkt, asp: G.asp });
  const wasDead = m.dead, r = orig(m, pkt, src);
  if (src === p && !wasDead && r) { p.lastCombat = G.time; lpOnHit(m);
    if ((arc || pkt._arc) && chance(0.35)) { let best = null, bd = 6; for (const o of G.zone.monsters) { if (o === m || o.dead) continue; const d = Math.hypot(o.x - m.x, o.z - m.z); if (d < bd) { bd = d; best = o; } } if (best) { for (let i = 0; i < 8; i++) { const k = i / 8; FX.add.emit(lerp(m.x, best.x, k), 1.2, lerp(m.z, best.z, k), 0, 0, 0, 0xffee66, 0.3, 0.2); } orig(best, { light: Math.round(r * 0.5), _done: 1 }, p); } } }
  return r;
});
playerMeleeHit = wrap(playerMeleeHit, function (orig, t, skill) { const r = orig(t, skill); const p = G.player; if (t && t.type === 'monster') gainRes(p, p.cls === 'warden' ? 6 : p.cls === 'bonebinder' ? 3 : 0); return r; });
damagePlayer = wrap(damagePlayer, function (orig, pkt, src) {
  const p = G.player; if (p.dead) return 0;
  if (p.roll && p.roll.t > 0) { if (!p._dodT || G.time - p._dodT > 0.3) { p._dodT = G.time; UI.floatText(p.x, 2.2, p.z, 'evade', '#aab'); } return 0; }
  let k = 1; if (p.buffs.aspward && p.buffs.aspward.until > G.time) k *= 0.8; if (k !== 1) { pkt = { ...pkt }; for (const f of ['phys', 'fire', 'cold', 'light', 'magic', 'pois']) if (pkt[f]) pkt[f] *= k; }
  const life0 = p.life; if (p.ward > 0) { /* absorb after the hit */ }
  const r = orig(pkt, src) || 0;
  if (p.ward > 0 && r > 0) { const a = Math.min(p.ward, r); p.ward -= a; p.life = Math.min(p.S.maxLife, p.life + a); if (p.dead && p.life > 0) { /* ward saved the hero */ } }
  if (r > 0) { if (p.cls === 'warden') gainRes(p, 2); p.lastCombat = G.time; }
  const L = p.lp; if (L && r > 0 && src && src.type === 'monster' && !src.dead) {
    if (L.has('thornmail') && pkt.melee) damageMonster(src, { phys: Math.round(r * 0.5), _done: 1 }, null);
    if (p.season && seasonTheme(p) === 'thorns' && pkt.melee) damageMonster(src, { phys: Math.round(r), _done: 1 }, null); }
  if (L && L.has('wardstone') && !p.dead && p.life < p.S.maxLife * 0.35 && (!p.wardT || G.time - p.wardT > 30)) { p.wardT = G.time; p.ward = p.S.maxLife / 3; FX.ring(p.x, p.z, 0xffe0a0, 2, 0.6); AudioSys.play('bell', 0.5); toast('A ward of stone closes around you.', '#ffe0a0'); }
  return r;
});

// ---------- 8. torment ----------
spawnMonster = wrap(spawnMonster, function (orig, z, kind, x, y, lvl, o = {}) {
  const m = orig(z, kind, x, y, lvl, o); const p = G.player; const T = p && p.difficulty === 2 ? (p.torment || 0) : 0;
  if (T && !o.ally) { m.life = m.maxLife = Math.round(m.maxLife * (1 + 0.5 * T)); m.dmg = m.dmg.map(v => Math.round(v * (1 + 0.18 * T))); m.xp = Math.round(m.xp * (1 + 0.35 * T)); }
  return m;
});
function tormentHTML(p) { if ((p.maxDiff || 0) < 2) return ''; const T = p.torment || 0;
  return `<h2 style="margin-top:12px;font-size:15px">Torment</h2><div class="g" style="font-size:12px;color:var(--dim);margin-bottom:6px">Only on Blackfire. Each step: +50% monster life, +18% monster damage, +35% experience, +30% magic find and more unique drops.</div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px">${Array.from({ length: 11 }, (_, i) => `<button class="btn${i === T ? ' on' : ''}" data-tor="${i}" style="padding:5px 0">${i ? 'T' + i : 'Off'}</button>`).join('')}</div>`; }
UI.renderWay = wrap(UI.renderWay, function (orig) { orig.call(this); if (this.wayMode === 'rift') return; const el = $('#pWay'), p = G.player; if (!ZONES[G.zone.id].safe) return; el.insertAdjacentHTML('beforeend', tormentHTML(p)); el.querySelectorAll('[data-tor]').forEach(b => b.onclick = () => { p.torment = +b.dataset.tor; recalc(p); AudioSys.play('click'); toast(p.torment ? `Torment ${p.torment}. ${p.difficulty === 2 ? 'New foes will be far deadlier.' : 'It applies once you play on Blackfire.'}` : 'Torment off.', '#d2423a'); this.renderWay(); }); });

// ---------- 9. wandering rifts and rift keys ----------
startRift = wrap(startRift, function (orig, tier, opt = {}) {
  const p = G.player; if (p.riftKeys === undefined) p.riftKeys = 3;
  if (opt.wander) { tier = Math.max(1, Math.round((p.level - 6) / 2)); const r = orig(tier, opt); if (G.rift) { G.rift.wander = true; ZONES.rift.sub = 'Wandering rift · ' + ZONES.rift.sub; } return r; }
  if (!opt.mods && !opt.theme) { if (p.riftKeys <= 0) { toast('You need a Rift Key. Seal a wandering rift to earn one.', '#d070ff'); AudioSys.play('error'); return; } p.riftKeys--; }
  return orig(tier, opt);
});
recordRift = wrap(recordRift, function (orig, p, R) { if (R && R.wander) return; return orig(p, R); });
UI.renderRift = wrap(UI.renderRift, function (orig) { orig.call(this); const p = G.player, el = $('#pWay'); if (p.riftKeys === undefined) p.riftKeys = 3;
  el.querySelector('h2').insertAdjacentHTML('afterend', `<div class="wander"><button class="btn" id="bWander">Open a wandering rift</button><span style="font-size:12px;color:var(--dim)">No timer, sized to your level. Its guardian always leaves a Rift Key.</span></div><div style="font-size:13px;margin:4px 0">Rift Keys: <b style="color:#d070ff">${p.riftKeys}</b> <span style="color:var(--dim);font-size:12px">(each timed tier below costs one)</span></div>`);
  $('#bWander').onclick = () => { this.close('way'); startRift(1, { wander: true }); }; });

// ---------- 10. evade roll ----------
function tryRoll(dirx, dirz) {
  const p = G.player; if (!p || p.dead || inTitle || G.paused || (p.rollCd || 0) > G.time || p.roll) return;
  if (dirx === undefined) { if (TOUCH.on && TOUCH.joy && (Math.abs(TOUCH.joy.dx) + Math.abs(TOUCH.joy.dy) > 0.2)) { const w = TOUCH.screenToWorld(TOUCH.joy.dx, TOUCH.joy.dy); dirx = w[0]; dirz = w[1]; } else if (UI.mouse && !TOUCH.on) { const g = groundAt(UI.mouse[0], UI.mouse[1]); if (g) { dirx = g[0] - p.x; dirz = g[1] - p.z; } } }
  if (dirx === undefined || Math.hypot(dirx, dirz) < 0.01) { dirx = Math.sin(p.rot); dirz = Math.cos(p.rot); }
  const d = Math.hypot(dirx, dirz); p.roll = { dx: dirx / d, dz: dirz / d, t: 0.32 }; p.rollCd = G.time + 2.2; p.cmd = null; p.spin = null; p.rot = Math.atan2(dirx, dirz); AudioSys.play('swing', 0.6); FX.burst(p.x, 0.3, p.z, 0x8a7a5a, 14, 2, { normal: true, size: 0.3 });
}
function updateRoll(dt) {
  const p = G.player; if (!p || !p.roll) return; const R = p.roll; const sp = 15 * Math.min(dt, R.t); moveCircle(p, R.dx * sp, R.dz * sp); R.t -= dt; p.cmd = null; p.anim.state = 'run';
  if (Math.random() < 0.6) FX.norm.emit(p.x + rnd(-.2, .2), 0.2, p.z + rnd(-.2, .2), 0, 0.5, 0, 0x7a6a4a, 0.3, 0.5); if (R.t <= 0) p.roll = null;
  const b = $('#troll'); if (b) { const left = Math.max(0, (p.rollCd || 0) - G.time); b.classList.toggle('off', left > 0); }
}
addEventListener('keydown', e => { if (e.code === 'Space' && G.player && !inTitle && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) { e.preventDefault(); tryRoll(); } });
function buildRollButton() { if ($('#troll')) return; const b = document.createElement('div'); b.id = 'troll'; b.className = 'tbtn'; b.innerHTML = '<span>⤳</span>'; $('#app').appendChild(b); b.addEventListener('touchstart', e => { e.preventDefault(); tryRoll(); }, { passive: false }); b.addEventListener('click', () => tryRoll()); }

// ---------- 6. the artisan (smith): salvage, forge, enchant, transmog ----------
const CRAFT_MATS = { scrap: 'Iron Scrap', dust: 'Glimmer Dust', ember: 'Forge Ember', essence: 'Hollow Essence' };
function smithLvl(p) { return p.smithLvl || 1; }
function salvageOf(it) { return { normal: { scrap: 1 }, magic: { scrap: 2, dust: 1 }, rare: { dust: 2, ember: 1 }, unique: { essence: 1, ember: 1 }, set: { essence: 1, ember: 1 } }[it.rarity] || null; }
function salvageList(p, r) { return p.inv.items.filter(e => { const B = BASES[e.it.base]; return GEAR_SLOTS.has(B.slot) && !B.charm && e.it.rarity === r && !e.it.rw; }); }
function smithUpCost(L) { return { gold: 800 * L * L, dust: 4 * L, ember: Math.max(0, L - 2) * 2, essence: L >= 7 ? L - 6 : 0 }; }
function canPay(p, c) { const m = p.mats || {}; return p.gold >= (c.gold || 0) && Object.keys(CRAFT_MATS).every(k => (m[k] || 0) >= (c[k] || 0)); }
function pay(p, c) { p.mats = p.mats || {}; p.gold -= c.gold || 0; for (const k in CRAFT_MATS) if (c[k]) p.mats[k] -= c[k]; }
function costTxt(c) { return [c.gold ? c.gold.toLocaleString('en') + 'g' : '', ...Object.keys(CRAFT_MATS).filter(k => c[k]).map(k => `${c[k]} ${CRAFT_MATS[k]}`)].filter(Boolean).join(', '); }
function forgeCost(p) { return { gold: 300 + 60 * p.level, dust: 5, ember: 2 }; }
function enchCost(p) { return { gold: 200 + 40 * p.level, dust: 2 }; }
const FORGE_SLOTS = [['weapon', 'Weapon'], ['shield', 'Shield'], ['head', 'Helm'], ['torso', 'Armour'], ['gloves', 'Gloves'], ['boots', 'Boots'], ['belt', 'Belt'], ['ring', 'Ring'], ['amulet', 'Amulet']];
function forgeItem(p, slot) {
  const L = smithLvl(p), ilvl = p.level + L; const pool = GEAR_KEYS.filter(k => BASES[k].slot === slot && BASES[k].lvl <= ilvl && !BASES[k].charm); if (!pool.length) return null;
  let best = null; for (let i = 0; i < 1 + Math.floor(L / 3); i++) { const it = newItem(pick(pool), { ilvl }); makeRare(it); if (!best || Object.keys(it.mods).length > Object.keys(best.mods).length) best = it; } return best;
}
function enchantItem(it, key) { const tmp = newItem(it.base, { ilvl: it.ilvl || G.player.level }); makeRare(tmp); const keys = Object.keys(tmp.mods).filter(k => k === key || !(k in it.mods)); const nk = keys.length ? pick(keys) : key; const old = it.mods[key]; delete it.mods[key]; it.mods[nk] = nk in tmp.mods ? tmp.mods[nk] : old; it.ench = nk; return nk; }
function artisanHTML(U) {
  const p = G.player, tab = U.artTab || 'salvage', m = p.mats || {}, L = smithLvl(p);
  let h = `<button class="x" data-close>×</button><h2>The Artisan's Bench</h2><div style="font-size:13px;color:var(--dim)">Smith level <b style="color:var(--gold)">${L}</b> of 10 · ${Object.entries(CRAFT_MATS).map(([k, n]) => `${n}: <b style="color:#e8d8b8">${m[k] || 0}</b>`).join(' · ')}</div><div class="stabs" style="margin-top:8px">${[['salvage', 'Salvage'], ['forge', 'Forge'], ['enchant', 'Enchant'], ['mog', 'Transmog']].map(([k, n]) => `<button class="btn${k === tab ? ' on' : ''}" data-at="${k}">${n}</button>`).join('')}</div>`;
  if (tab === 'salvage') { h += `<p style="font-size:13px;color:var(--dim)">Break down gear from your pack into materials. Runewords, charms and worn gear are never touched.</p>` + ['normal', 'magic', 'rare', 'unique', 'set'].map(r => { const n = salvageList(p, r).length; return `<button class="btn" data-salv="${r}" ${n ? '' : 'disabled'} style="display:block;width:100%;margin:3px 0">Salvage all ${r === 'normal' ? 'plain' : r} gear in your pack (${n})</button>`; }).join('');
    const c = smithUpCost(L); h += L < 10 ? `<h2 style="font-size:15px;margin-top:10px">Train the smith</h2><div style="font-size:12px;color:var(--dim)">Each level adds one item level to forged gear, extra rolls at levels 3, 6 and 9, and finer wares in the shop.</div><button class="btn" data-a2="train" ${canPay(p, c) ? '' : 'disabled'} style="margin-top:4px">Train to level ${L + 1}: ${costTxt(c)}</button>` : '<div style="color:var(--gold);margin-top:8px">The smith is a master.</div>'; }
  if (tab === 'forge') { const c = forgeCost(p); h += `<p style="font-size:13px;color:var(--dim)">Forge a rare item of item level ${p.level + L}. Cost: ${costTxt(c)}.</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">${FORGE_SLOTS.map(([s, n]) => `<button class="btn" data-forge="${s}" ${canPay(p, c) ? '' : 'disabled'}>${n}</button>`).join('')}</div>`; }
  if (tab === 'enchant') { const c = enchCost(p); h += `<p style="font-size:13px;color:var(--dim)">Replace one property of a worn item with a new random one. Once you enchant a property, only that one can be enchanted again. Cost: ${costTxt(c)}.</p>`;
    for (const s of EQ_SLOTS) { const it = p.equip[s]; if (!it || !it.mods || it.rarity === 'normal' || it.rw) continue; const keys = Object.keys(it.mods); if (!keys.length) continue;
      h += `<div style="margin:6px 0 2px;color:${itemColor(it)}">${esc(itemName(it))}</div>` + keys.map(k => { const ok = (!it.ench || it.ench === k) && canPay(p, c); let line = k; try { line = modLines({ [k]: it.mods[k] })[0] || k; } catch (e) { } return `<button class="btn" data-ench="${s}:${k}" ${ok ? '' : 'disabled'} style="font-size:12px;margin:2px">${it.ench === k ? '✦ ' : ''}${esc(line)}</button>`; }).join(''); } }
  if (tab === 'mog') { h += `<p style="font-size:13px;color:var(--dim)">Change how your weapon or shield looks without changing what it does. Cost: ${(250 + 25 * p.level).toLocaleString('en')}g.</p>`;
    for (const s of ['rh', 'lh']) { const it = p.equip[s]; if (!it) continue; const B = BASES[it.base]; const opts = GEAR_KEYS.filter(k => { const b = BASES[k]; return b.slot === B.slot && !!b.ranged === !!B.ranged && !!b.twoH === !!B.twoH && b.lvl <= p.level + 3 && k !== it.base; });
      h += `<div style="margin:6px 0 2px;color:${itemColor(it)}">${esc(itemName(it))}${it.look ? ` <button class="btn" data-mog="${s}:" style="font-size:11px">Restore its look</button>` : ''}</div><div style="display:flex;flex-wrap:wrap;gap:3px">${opts.map(k => `<button class="btn${it.look === k ? ' on' : ''}" data-mog="${s}:${k}" style="font-size:12px" ${p.gold >= 250 + 25 * p.level ? '' : 'disabled'}>${esc(BASES[k].name)}</button>`).join('')}</div>`; } }
  return h;
}
function openArtisan(U) { const el = $('#pDialog'); el.innerHTML = artisanHTML(U); U.open('dialog'); U.open('inv', true); bindArtisan(el, U); }
function bindArtisan(el, U) {
  const p = G.player, re = () => { el.innerHTML = artisanHTML(U); bindArtisan(el, U); UI.dirty = true; };
  el.querySelector('[data-close]').onclick = () => U.close('dialog');
  el.querySelectorAll('[data-at]').forEach(b => b.onclick = () => { U.artTab = b.dataset.at; AudioSys.play('click'); re(); });
  el.querySelectorAll('[data-salv]').forEach(b => b.onclick = () => { p.mats = p.mats || {}; const got = {}; for (const e of salvageList(p, b.dataset.salv)) { const s = salvageOf(e.it); p.inv.remove(e.it); for (const k in s) { p.mats[k] = (p.mats[k] || 0) + s[k]; got[k] = (got[k] || 0) + s[k]; } } AudioSys.play('barrel', 0.7); toast('Salvaged: ' + Object.entries(got).map(([k, v]) => `${v} ${CRAFT_MATS[k]}`).join(', '), '#c9a463'); re(); });
  el.querySelectorAll('[data-a2=train]').forEach(b => b.onclick = () => { const c = smithUpCost(smithLvl(p)); if (!canPay(p, c)) return; pay(p, c); p.smithLvl = smithLvl(p) + 1; AudioSys.play('quest'); toast(`The smith is now level ${p.smithLvl}.`, '#c9a463'); re(); });
  el.querySelectorAll('[data-forge]').forEach(b => b.onclick = () => { const c = forgeCost(p); if (!canPay(p, c)) return; const it = forgeItem(p, b.dataset.forge); if (!it) { toast('Nothing of that kind can be forged at your level.', '#9a968e'); return; } if (!p.inv.autoAdd(it)) { toast('Your pack is full.', '#d2423a'); return; } pay(p, c); AudioSys.play('hit', 0.8); FX.burst(p.x, 1.2, p.z, 0xff9a40, 30, 3); toast(`Forged: ${itemName(it)}`, itemColor(it)); re(); });
  el.querySelectorAll('[data-ench]').forEach(b => b.onclick = () => { const [s, k] = b.dataset.ench.split(':'); const it = p.equip[s], c = enchCost(p); if (!it || !canPay(p, c)) return; pay(p, c); const nk = enchantItem(it, k); recalc(p); AudioSys.play('rune'); let line = nk; try { line = modLines({ [nk]: it.mods[nk] })[0]; } catch (e) { } toast('Enchanted: ' + line, '#b08aff'); re(); });
  el.querySelectorAll('[data-mog]').forEach(b => b.onclick = () => { const [s, k] = b.dataset.mog.split(':'); const it = p.equip[s]; if (!it) return; if (k) { const cost = 250 + 25 * p.level; if (p.gold < cost) return; p.gold -= cost; it.look = k; } else delete it.look; refreshPlayerGear(p); AudioSys.play('click'); re(); });
}
refreshPlayerGear = wrap(refreshPlayerGear, function (orig, p) { const sw = []; for (const s of ['rh', 'lh']) { const it = p.equip[s]; if (it && it.look && BASES[it.look]) { sw.push([it, it.base]); it.base = it.look; } } try { return orig(p); } finally { for (const [it, b] of sw) it.base = b; } });
UI.dialog = wrap(UI.dialog, function (orig, n) { orig.call(this, n); if (n.role !== 'smith') return; const o = $('#pDialog .opts'); if (!o) return; o.insertAdjacentHTML('afterbegin', `<button class="btn" data-a3="art">The Artisan's Bench (salvage, forge, enchant, transmog)</button>`); o.querySelector('[data-a3]').onclick = () => { AudioSys.play('click'); this.close('dialog'); openArtisan(this); }; });
// a trained smith stocks better wares
UI.openVendor = wrap(UI.openVendor, function (orig, kind) { orig.call(this, kind); const p = G.player, L = smithLvl(p); if (kind !== 'smith' || L < 2) return; const g = this.vendorStock; for (let i = 0; i < L - 1; i++) { const it = genGear(p.level + L, 0, chance(0.12 * L) ? 'rare' : 'magic'); if (it.rarity === 'unique' || it.rarity === 'set') continue; g.autoAdd(it); } UI.dirty = true; this.render('vendor'); });

// ---------- 7. local seasons ----------
const SEASONS = [
  { id: 'embers', name: 'Season of Embers', desc: 'Every foe you slay bursts into flame.', col: '#ff8a3a', skin: ['#ffb060', '#ff5a10'] },
  { id: 'tides', name: 'Season of Tides', desc: 'Health globes fall twice as often, heal twice as much and pull from afar.', col: '#5ad8ff', skin: ['#a0f0ff', '#2a9aff'] },
  { id: 'thorns', name: 'Season of Thorns', desc: 'Melee attackers take all the damage they deal you.', col: '#7ae07a', skin: ['#b0ff90', '#3aa02a'] },
];
function currentSeason() { const d = new Date(); return SEASONS[(d.getFullYear() * 12 + d.getMonth()) % SEASONS.length]; }
function seasonTheme(p) { return p && p.season ? p.season : null; }
const JOURNEY = [
  ['Reach level 10', p => p.level >= 10], ['Defeat Vharra', p => p.quests.matriarch >= 2], ['Choose a skill aspect', p => Object.values(p.aspect || {}).some(Boolean)],
  ['Reach level 20', p => p.level >= 20], ['Defeat the Glass Regent', p => p.quests.regent >= 2], ['Salvage at the Artisan\'s Bench', p => Object.values(p.mats || {}).some(v => v > 0)],
  ['Complete 3 bounties', p => (p.bountiesDone || 0) >= 3], ['Slay a Hoardling', p => (p.gobs || 0) >= 1], ['Reach level 30', p => p.level >= 30],
  ['Defeat the Hollow King', p => p.quests.king >= 2], ['Seal a tier 5 timed rift', p => (p.riftMax || 0) >= 5], ['Reach Paragon 5', p => (p.paragon || 0) >= 5],
];
function cosmetics() { try { return JSON.parse(lsGet('hollowmarch_cosm') || '{}'); } catch (e) { return {}; } }
let sjT = 0;
function updateSeason(dt) {
  const p = G.player; if (!p || !p.season || inTitle) return; sjT -= dt; if (sjT > 0) return; sjT = 1.3; p.sj = p.sj || {};
  JOURNEY.forEach(([n, t], i) => { if (p.sj[i]) return; let ok = false; try { ok = t(p); } catch (e) { } if (ok) { p.sj[i] = 1; toast(`Season journey: ${n} ✓`, SEASONS.find(s => s.id === p.season).col); AudioSys.play('quest', 0.5); } });
  if (Object.keys(p.sj).length >= JOURNEY.length && !p.sjDone) { p.sjDone = 1; const c = cosmetics(); c['pet_' + p.season] = 1; lsSet('hollowmarch_cosm', JSON.stringify(c)); p.gold += 25000; toast('Season journey complete! A new Cinderkit coat is unlocked for all heroes (Menu) and 25,000 gold is yours.', '#ffd76a'); saveGame(); }
}
function seasonHTML(p) { if (!p.season) return ''; const S = SEASONS.find(s => s.id === p.season); const n = Object.keys(p.sj || {}).length;
  return `<h2 style="margin-top:14px;color:${S.col}">${esc(S.name)}</h2><div style="font-size:13px;color:var(--dim);margin-bottom:4px">${esc(S.desc)} Journey: ${n} of ${JOURNEY.length}.</div>` + JOURNEY.map(([t], i) => `<div style="font-size:13px;color:${(p.sj || {})[i] ? S.col : '#6a6458'}">${(p.sj || {})[i] ? '✓' : '○'} ${esc(t)}</div>`).join(''); }
journalHTML = wrap(journalHTML, function (orig) { const p = G.player; const b = p.bounty; return seasonHTML(p) + (b ? `<h2 style="margin-top:14px">Bounty</h2><div style="font-size:13px">${esc(bountyText(b))}: ${b.got} of ${b.need}${b.done ? ' · <span style="color:#ffd76a">return to a captain</span>' : ''}</div>` : '') + orig(); });
spawnPet = wrap(spawnPet, function (orig) { orig(); const p = G.player; if (!G.pet || !p || !p.petSkin || !cosmetics()['pet_' + p.petSkin]) return; const S = SEASONS.find(s => s.id === p.petSkin); if (!S) return; G.pet.mesh.traverse(o => { if (o.isMesh && o.material && o.material.emissive && o.geometry === GEO.petB || o.isMesh && o.material && o.material.emissive && GEO.petE === o.geometry) { o.material = o.material.clone(); o.material.color.set(S.skin[0]); o.material.emissive.set(S.skin[1]); } if (o.isSprite) { o.material = o.material.clone(); o.material.color.set(S.skin[1]); } }); });
function petSkinHTML() { const c = cosmetics(), have = SEASONS.filter(s => c['pet_' + s.id]); if (!have.length) return ''; const cur = G.player && G.player.petSkin || ''; return `<div class="vol">Pet coat<select id="petSel"><option value="">Ember (default)</option>${have.map(s => `<option value="${s.id}"${cur === s.id ? ' selected' : ''}>${s.name.replace('Season of ', '')}</option>`).join('')}</select></div>`; }
function bindPetSkin() { const s = $('#petSel'); if (s) s.onchange = () => { if (!G.player) return; G.player.petSkin = s.value; if (G.player.petOn) spawnPet(); }; }

// ---------- per-frame + zone entry ----------
let lastZoneD3 = null, decayT = 0;
function updateD3(dt) {
  const p = G.player; if (!p || inTitle || !G.zone) return;
  if (G.zone !== lastZoneD3) { lastZoneD3 = G.zone; maybeHoardling(G.zone); }
  updateRoll(dt); updateGlobes(dt); updateHoardlings(dt); lpTick(dt); updateSeason(dt);
  if (RES[p.cls] && !p.dead) { const idle = !p.lastCombat || G.time - p.lastCombat > 3; if (p.cls === 'warden' && idle) p.mana = Math.max(0, p.mana - 6 * dt); }
  if (TOUCH.on && !$('#troll')) buildRollButton();
}
updateV6 = wrap(updateV6, function (orig, dt) { orig(dt); updateD3(dt); });
autoMana = wrap(autoMana, function (orig, dt) { const p = G.player; if (p && RES[p.cls]) return; return orig(dt); });
const _hoardKill = killMonster; killMonster = function (m, src) { if (m.kind === 'hoardling' && !m.dead) G.player.gobs = (G.player.gobs || 0) + 1; return _hoardKill(m, src); };
window.__D3 = { aspectsFor, aspectOf, tryRoll, spawnGlobe, maybeHoardling, forgeItem, enchantItem, openArtisan, paragonNeed, startRift: (...a) => startRift(...a), LP, SEASONS, currentSeason };
try { const s = currentSeason(), l = $('#seasonLbl'); if (l) l.textContent = `Seasonal hero: ${s.name}. ${s.desc} Finish its journey to unlock a pet coat.`; } catch (e) { }
