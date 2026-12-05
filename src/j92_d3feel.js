// ---- v100: critical hits, new item properties, screen shake, rift pylons, echo stones
// Everything wraps existing functions; all names are original.
const D3F = { critNow: false, seen: {}, stT: 0, auraT: 0, sndT: 0, areaT: 0, scT: 0 };
const ro = () => { try { return LANG.cur === 'ro'; } catch (e) { return false; } };
const L2 = (en, r) => ro() ? r : en;
const d3buff = k => { const p = G.player, b = p && p.buffs && p.buffs[k]; return !!(b && b.until > G.time); };
D3F.scale = (pkt, k) => { const o = { ...pkt }; for (const f of ['phys', 'fire', 'cold', 'light', 'magic', 'pois']) if (o[f]) o[f] *= k; return o; };
D3F.mine = src => { const p = G.player; return !!src && (src === p || (src.type === 'ally' && src.team === 'p')); };

// ---------- 1. new item properties ----------
Object.assign(MOD_TEXT, {
  critC: v => `+${v}% critical hit chance`, critD: v => `+${v}% critical hit damage`,
  cdr: v => `${v}% cooldown reduction`, rcr: v => `${v}% resource cost reduction`, area: v => `${v}% area damage`,
});
D3F.KEYS = ['critC', 'critD', 'cdr', 'rcr', 'area'];
modLines = wrap(modLines, function (orig, m, ...a) { const out = orig(m, ...a); try { for (const k of D3F.KEYS) if (m && m[k]) out.push(MOD_TEXT[k](m[k])); } catch (e) { } return out; });
PREFIXES.push(
  { n: 'Unerring', g: ['J', 'gloves', 'head'], l: 6, m: { critC: [2, 4] } }, { n: 'Fatal', g: ['J', 'gloves', 'head'], l: 20, m: { critC: [5, 7] } },
  { n: 'Sweeping', g: ['W', 'gloves', 'J'], l: 10, m: { area: [10, 20] } }, { n: 'Cataclysmic', g: ['W', 'gloves', 'J'], l: 24, m: { area: [21, 35] } },
  { n: 'Ascetic', g: ['J', 'W', 'head', 'shield'], l: 8, m: { rcr: [5, 10] } },
);
SUFFIXES.push(
  { n: 'of the Executioner', g: ['W', 'J', 'gloves'], l: 7, m: { critD: [12, 30] } }, { n: 'of Carnage', g: ['W', 'J', 'gloves'], l: 22, m: { critD: [31, 55] } },
  { n: 'of the Hourglass', g: ['J', 'head', 'shield', 'gloves'], l: 10, m: { cdr: [4, 8] } }, { n: 'of Still Water', g: ['J', 'head'], l: 24, m: { cdr: [9, 12] } },
);
// Romanian lines for the new properties
try { RO_PAT.push(
  [/^\+(\d+)% critical hit chance$/, '+$1% șansă de lovitură critică'], [/^\+(\d+)% critical hit damage$/, '+$1% daune la lovitura critică'],
  [/^(\d+)% cooldown reduction$/, '$1% reîncărcare mai rapidă'], [/^(\d+)% resource cost reduction$/, '$1% cost redus al abilităților'], [/^(\d+)% area damage$/, '$1% daune de zonă'],
); } catch (e) { }

// ---------- 2. echo stones (data; effects further down) ----------
const ECHO = {
  heartseeker: { name: 'Heartseeker Echo', col: '#ff4a5a', en: L => `Critical hits deal +${15 + 2 * L}% damage${L >= 25 ? ', and +5% critical hit chance' : ''}.`, ro: L => `Loviturile critice fac +${15 + 2 * L}% daune${L >= 25 ? ' și +5% șansă de lovitură critică' : ''}.` },
  tyrantbane: { name: 'Tyrantbane Echo', col: '#ffb030', en: L => `+${10 + L}% damage to elites, rift guardians and bosses.`, ro: L => `+${10 + L}% daune împotriva elitelor, gardienilor de rift și boșilor.` },
  farstrike: { name: 'Farstrike Echo', col: '#7ad0ff', en: L => `Up to +${Math.round(8 + 0.8 * L)}% damage to foes far from you (full at 10 yards).`, ro: L => `Până la +${Math.round(8 + 0.8 * L)}% daune monștrilor aflați departe de tine (maxim la 10 metri).` },
  rimeheart: { name: 'Rimeheart Echo', col: '#a0e8ff', en: L => `Hits may chill. Chilled foes take +${10 + L}% damage.`, ro: L => `Loviturile pot îngheța. Monștrii înghețați primesc +${10 + L}% daune.` },
  bloodwell: { name: 'Bloodwell Echo', col: '#d02030', en: L => `Each kill heals ${Math.min(6, 1 + 0.1 * L).toFixed(1)}% of your life.`, ro: L => `Fiecare ucidere îți reface ${Math.min(6, 1 + 0.1 * L).toFixed(1)}% din viață.` },
  hourglass: { name: 'Hourglass Echo', col: '#c0a0ff', en: L => `${Math.min(20, Math.round(4 + 0.3 * L))}% cooldown reduction and resource cost reduction.`, ro: L => `${Math.min(20, Math.round(4 + 0.3 * L))}% reîncărcare mai rapidă și cost redus al abilităților.` },
  stormcall: { name: 'Stormcall Echo', col: '#ffe860', en: L => `Hits may call lightning on up to 3 nearby foes for ${60 + 8 * L}% weapon damage.`, ro: L => `Loviturile pot chema fulgere pe până la 3 monștri din jur, cu ${60 + 8 * L}% din daunele armei.` },
};
const ECHO_MAX = 60;
RARITY_COL.echo = '#ff8a3a';
BASES.echostone = { name: 'Echo Stone', icon: 'charm1', w: 1, h: 1, slot: 'echo', named: true, lvl: 1, price: 600, tint: '#ff8a3a',
  tip: it => { const E = ECHO[it.echo]; if (!E) return ''; const L = it.elvl || 1; return `<div style="color:#ff9a4a">${L2('Echo stone', 'Piatră-ecou')} · ${L2('level', 'nivel')} ${L}${L >= ECHO_MAX ? ' (max)' : ''}</div><div>${L2(E.en(L), E.ro(L))}</div><div class="g" style="color:var(--dim)">${L2('Keep it in your bag. Up to three different echo stones work at once. Sealing a Hollow Rift can raise its level (higher tiers raise it more surely).', 'Ține-o în rucsac. Până la trei pietre-ecou diferite funcționează în același timp. Închiderea unui rift îi poate crește nivelul (treptele mari o cresc mai sigur).')}</div>`; } };
D3F.makeEcho = (k, L = 1) => { k = k || pick(Object.keys(ECHO)); const it = newItem('echostone', { ilvl: 1 }); it.rarity = 'echo'; it.echo = k; it.elvl = L; it.name = ECHO[k].name; it.reqLvl = 1; it.mods = {}; return it; };
// the active stones: the best of each kind, at most three
D3F.echoes = p => { const best = {}; try { for (const e of p.inv.items) { const it = e.it; if (it.base === 'echostone' && ECHO[it.echo] && (!best[it.echo] || (it.elvl || 1) > (best[it.echo].elvl || 1))) best[it.echo] = it; } } catch (e) { } return Object.values(best).sort((a, b) => (b.elvl || 1) - (a.elvl || 1)).slice(0, 3); };
D3F.elv = k => { const p = G.player; return (p && p._echo && p._echo[k]) || 0; };
// icon: a faceted stone in the echo's colour with its level
const ECHO_ICON = {};
itemIconURL = wrap(itemIconURL, function (orig, it) {
  if (!it || it.base !== 'echostone' || !ECHO[it.echo]) return orig(it);
  const L = it.elvl || 1, key = it.echo + L; if (ECHO_ICON[key]) return ECHO_ICON[key]; const c = ECHO[it.echo].col;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><radialGradient id="eg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="#140806"/></radialGradient></defs>`
    + `<circle cx="20" cy="20" r="17" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="2"/><path d="M20 4 L33 14 L29 33 L11 33 L7 14Z" fill="url(#eg)" stroke="#ffd9a0" stroke-width="1.2"/><path d="M20 4 L20 33 M7 14 L33 14 M11 33 L20 14 L29 33" stroke="#fff" stroke-opacity=".3" stroke-width=".8" fill="none"/>`
    + `<text x="37" y="38" text-anchor="end" font-family="Cinzel,serif" font-weight="700" font-size="12" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke">${L}</text></svg>`;
  return (ECHO_ICON[key] = svgURL(svg));
});

// ---------- 3. stats ----------
recalc = wrap(recalc, function (orig, p, ...a) {
  const r0 = orig(p, ...a), S = r0 || p.S;
  try { if (!S) return r0; const m = {}; for (const s of EQ_SLOTS) { const it = p.equip[s]; if (it && meetsReqRaw(it, p)) { const im = itemMods(it); for (const k of D3F.KEYS) if (im[k]) m[k] = (m[k] || 0) + im[k]; } }
    for (const k in (p.setN || {})) for (const n in SETS[k].bonus) if (p.setN[k] >= +n) { const b = SETS[k].bonus[n]; for (const kk of D3F.KEYS) if (b[kk]) m[kk] = (m[kk] || 0) + b[kk]; }
    const ech = {}; for (const it of D3F.echoes(p)) ech[it.echo] = it.elvl || 1; p._echo = ech;
    if (ech.heartseeker) { m.critD = (m.critD || 0) + 15 + 2 * ech.heartseeker; if (ech.heartseeker >= 25) m.critC = (m.critC || 0) + 5; }
    if (ech.hourglass) { const v = Math.min(20, Math.round(4 + 0.3 * ech.hourglass)); m.cdr = (m.cdr || 0) + v; m.rcr = (m.rcr || 0) + v; }
    S.critC = Math.min(75, 5 + (m.critC || 0)); S.critD = 50 + (m.critD || 0); S.cdr = Math.min(50, m.cdr || 0); S.rcr = Math.min(40, m.rcr || 0); S.area = m.area || 0;
    if (d3buff('pyl_haste')) { S.frw += 40; S.ias += 50; S.fcr += 50; }
  } catch (e) { console.warn('d3f recalc', e); }
  return r0;
});
skillMana = wrap(skillMana, function (orig, id, p, ...a) { const v = orig(id, p, ...a); try { if (p === G.player) { if (d3buff('pyl_haste')) return 0; const r = (p.S && p.S.rcr) || 0; if (r > 0) return Math.ceil(v * (1 - r / 100)); } } catch (e) { } return v; });
// character sheet
UI.renderChar = wrap(UI.renderChar, function (orig, ...a) { const r = orig.apply(this, a);
  try { const S = G.player.S, kv = $('#pChar').querySelectorAll('.kv')[1]; if (kv && S.critC !== undefined) kv.insertAdjacentHTML('beforeend', `<span>${L2('Critical hit chance', 'Șansă de lovitură critică')}</span><span style="color:#ffd040">${S.critC}%</span><span>${L2('Critical hit damage', 'Daune la lovitura critică')}</span><span style="color:#ffd040">+${S.critD}%</span>`
      + `<span>${L2('Cooldown reduction', 'Reîncărcare mai rapidă')}</span><span>${S.cdr}%</span><span>${L2('Resource cost reduction', 'Cost redus al abilităților')}</span><span>${S.rcr}%</span><span>${L2('Area damage', 'Daune de zonă')}</span><span>${S.area}%</span>`
      + (Object.keys(G.player._echo || {}).length ? `<span>${L2('Echo stones', 'Pietre-ecou')}</span><span style="color:#ff9a4a">${Object.entries(G.player._echo).map(([k, L]) => ECHO[k].name.replace(' Echo', '') + ' ' + L).join(', ')}</span>` : '')); } catch (e) { }
  return r; });

// ---------- 4. critical hits, area damage, echo effects, pylon of might ----------
damageMonster = wrap(damageMonster, function (orig, m, pkt, src, ...a) {
  const p = G.player; let crit = false;
  try { if (pkt && m && !m.dead && !m.immune && p && p.S && D3F.mine(src) && !pkt._area) { let k = 1;
      if (Math.random() * 100 < (p.S.critC || 5)) { crit = true; k *= 1 + (p.S.critD || 50) / 100; }
      const E = p._echo || {};
      if (E.tyrantbane && (m.champ || m.unique || m.boss || m.tag === 'guardian')) k *= 1 + (10 + E.tyrantbane) / 100;
      if (E.farstrike) { const d = Math.hypot(m.x - p.x, m.z - p.z); k *= 1 + clamp((d - 2) / 8, 0, 1) * (8 + 0.8 * E.farstrike) / 100; }
      if (E.rimeheart) { if (m.status && m.status.chill > 0) k *= 1 + (10 + E.rimeheart) / 100; else if (m.status && chance(0.1)) m.status.chill = Math.max(m.status.chill || 0, m.boss ? 1 : 2); }
      if (d3buff('pyl_power')) k *= 3;
      if (k !== 1) pkt = D3F.scale(pkt, k); } } catch (e) { }
  const was = D3F.critNow; D3F.critNow = crit; let r;
  try { r = orig(m, pkt, src, ...a); } finally { D3F.critNow = was; }
  try { if (r > 0 && p && D3F.mine(src) && !pkt._area) {
      if (crit) { G.shake = Math.max(G.shake || 0, m.boss ? 0.09 : 0.06); if (G.time - D3F.sndT > 0.12) { D3F.sndT = G.time; try { AudioSys.play('hit', 0.35, m.x, m.z); } catch (e) { } } }
      const ar = p.S.area || 0;
      if (ar > 0 && chance(0.2)) { let n = 0; const v = r * ar / 100; for (const o of G.zone.monsters) { if (o === m || o.dead || o.ally || o.team === 'p' || n >= 6) continue; if (Math.hypot(o.x - m.x, o.z - m.z) < 3.5) { n++; damageMonster(o, { magic: v, _area: 1, _skk: 1 }, src); } } if (n && G.time - D3F.areaT > 0.25) { D3F.areaT = G.time; FX.ring(m.x, m.z, 0xffb060, 3.5, 0.3); } }
      const E = p._echo || {};
      if (E.stormcall && G.time - D3F.scT > 0.5 && chance(0.12)) { D3F.scT = G.time; const S = p.S, v = ((S.dmg[0] + S.dmg[1]) / 2) * (0.6 + 0.08 * E.stormcall) + p.level * 3; let n = 0;
        for (const o of G.zone.monsters) { if (o.dead || o.ally || o.team === 'p' || n >= 3) continue; if (Math.hypot(o.x - m.x, o.z - m.z) < 6) { n++; FX.bolt(o.x, 7, o.z, o.x, 0.5, o.z, 0xffe860); damageMonster(o, { light: v, _area: 1, _skk: 1 }, src); } }
        try { AudioSys.play('zap', 0.5, m.x, m.z); } catch (e) { } }
    } } catch (e) { }
  return r;
});
killMonster = wrap(killMonster, function (orig, m, src, ...a) { const was = !m.dead; const r = orig(m, src, ...a);
  try { const p = G.player, L = (p._echo || {}).bloodwell; if (was && L && !m.thrall && !p.dead) p.life = Math.min(p.S.maxLife, p.life + p.S.maxLife * Math.min(6, 1 + 0.1 * L) / 100); } catch (e) { }
  return r; });
// big golden numbers for critical hits
UI.floatText = wrap(UI.floatText, function (orig, x, y, z, v, col, ...a) { const f = this.ftPool.find(f => f.t <= 0) || this.ftPool[0]; const r = orig.call(this, x, y, z, v, col, ...a);
  try { const c = D3F.critNow && typeof v === 'number'; f.el.classList.remove('crit'); if (c) { void f.el.offsetWidth; f.el.classList.add('crit'); f.el.textContent = v + '!'; f.el.style.color = '#ffd040'; f.t = 1.15; } } catch (e) { }
  return r; });
{ const st = document.createElement('style'); st.textContent = `.dmg.crit{font-size:23px;font-weight:900;text-shadow:0 0 6px #ff7a00,0 0 3px #000,0 0 2px #000;animation:critpop .28s ease-out;z-index:2}
@keyframes critpop{0%{transform:translate(-50%,-50%) scale(1.9)}100%{transform:translate(-50%,-50%) scale(1)}}`; document.head.appendChild(st); }

// ---------- 5. screen shake (big skills, slams and critical hits shake the camera a little; Menu to turn off) ----------
D3F.shakeOn = () => lsGet('hollowmarch_shake') !== '0';
updateCamera = wrap(updateCamera, function (orig, dt, ...a) { const r = orig(dt, ...a);
  try { const s = G.shake || 0; if (s > 0) { if (D3F.shakeOn() && !inTitle) { const amp = Math.min(0.35, s) * 1.1; camera.position.x += (Math.random() - 0.5) * amp; camera.position.y += (Math.random() - 0.5) * amp * 0.6; camera.position.z += (Math.random() - 0.5) * amp; } G.shake = Math.max(0, s - dt * 1.4); } } catch (e) { }
  return r; });
{ const prev = assetMenuHTML; assetMenuHTML = function () { return prev() + `<label class="vol"><input type="checkbox" id="shakeChk"${D3F.shakeOn() ? ' checked' : ''} style="flex:0">${L2('Screen shake', 'Tremurul ecranului')}</label>`; };
  document.addEventListener('change', e => { if (e.target && e.target.id === 'shakeChk') { lsSet('hollowmarch_shake', e.target.checked ? '1' : '0'); if (!e.target.checked) G.shake = 0; } }); }

// ---------- 6. cooldown reduction: ultimates and healing draughts ----------
D3F.cdAdj = (obj, key, tag) => { const v = obj[key]; if (typeof v !== 'number') return; const p = G.player, cdr = (p.S && p.S.cdr) || 0;
  if (v > G.time + 0.05 && v > (D3F.seen[tag] || 0) + 0.01) { if (cdr > 0) obj[key] = G.time + (v - G.time) * (1 - cdr / 100); D3F.seen[tag] = obj[key]; } };

// ---------- 7. rift pylons ----------
Object.assign(SHRINE, {
  pyl_power: { name: 'Pylon of Might', col: '#ff3a2a', msg: 'Your damage is tripled for 30 seconds' },
  pyl_storm: { name: 'Pylon of the Tempest', col: '#6ad0ff', msg: 'Lightning lashes the foes around you for 30 seconds' },
  pyl_haste: { name: 'Pylon of Haste', col: '#ffe070', msg: 'You move, strike and cast much faster and skills cost nothing for 30 seconds' },
  pyl_aegis: { name: 'Pylon of the Aegis', col: '#c080ff', msg: 'Nothing can hurt you for 20 seconds' },
});
const PYL_RO = { pyl_power: 'Daunele tale se triplează timp de 30 de secunde', pyl_storm: 'Fulgere lovesc monștrii din jurul tău timp de 30 de secunde', pyl_haste: 'Te miști, lovești și arunci vrăji mult mai repede, iar abilitățile nu costă nimic, timp de 30 de secunde', pyl_aegis: 'Nimic nu te poate răni timp de 20 de secunde' };
const PYL_GLYPH = { pyl_power: '<path d="M24 6 L30 18 L42 20 L33 29 L36 42 L24 35 L12 42 L15 29 L6 20 L18 18Z" fill="#ff4a3a"/>', pyl_storm: '<path d="M27 4 L12 27 H22 L18 44 L36 18 H26 L30 4Z" fill="#8ad8ff"/>', pyl_haste: '<path d="M8 14 H30 M4 24 H34 M8 34 H30" stroke="#ffe070" stroke-width="4" stroke-linecap="round"/><path d="M32 10 L44 24 L32 38" stroke="#ffe070" stroke-width="4" fill="none"/>', pyl_aegis: '<path d="M24 5 L40 11 V24 C40 34 32 40 24 43 C16 40 8 34 8 24 V11Z" fill="#b070ff"/><circle cx="24" cy="23" r="7" fill="#f0e0ff"/>' };
try { for (const k in PYL_GLYPH) { const S = SHRINE[k]; window.SHRINE_BUFFS.push([k, svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="6" fill="#160a12"/>${PYL_GLYPH[k]}</svg>`), S.name + ': ' + S.msg]);
  LANGX.map.set(S.name + ': ' + S.msg + '.', S.name + ': ' + PYL_RO[k] + '.'); LANGX.map.set(S.name + ': ' + S.msg, S.name + ': ' + PYL_RO[k]); } } catch (e) { }
useObject = wrap(useObject, function (orig, o, ...a) { const fresh = o && o.k === 'shrine' && !o.used && String(o.stype || '').startsWith('pyl_'); const r = orig(o, ...a);
  try { if (fresh && o.used) { const p = G.player, k = o.stype; p.buffs[k] = { until: G.time + (k === 'pyl_aegis' ? 20 : 30) }; recalc(p); G.shake = 0.25; FX.ring(p.x, p.z, parseInt(SHRINE[k].col.slice(1), 16), 6, 0.7); FX.burst(p.x, 1.5, p.z, parseInt(SHRINE[k].col.slice(1), 16), 120, 8, { size: 0.5 }); try { VIB.go([40, 40, 90], 0); } catch (e) { } } } catch (e) { }
  return r; });
D3F.placePylons = () => { const z = G.zone, R = G.rift, p = G.player; if (!z || z.id !== 'rift' || !R || R.uber || R._pyl) return; R._pyl = 1;
  const kinds = Object.keys(PYL_GLYPH).sort(() => Math.random() - 0.5), n = R.tier >= 4 ? 2 : 1, cand = [];
  for (let y = 1; y < z.H - 1; y++) for (let x = 1; x < z.W - 1; x++) if (isWalk(z, x, y) && isWalk(z, x + 1, y) && isWalk(z, x - 1, y) && isWalk(z, x, y + 1) && isWalk(z, x, y - 1)) { const X = tw(x), Y = tw(y); if (Math.hypot(X - p.x, Y - p.z) > 18) cand.push([X, Y]); }
  const used = []; for (let i = 0; i < n && cand.length; i++) { let c = null; for (let t = 0; t < 30; t++) { const q = cand[Math.floor(Math.random() * cand.length)]; if (used.every(u => Math.hypot(u[0] - q[0], u[1] - q[1]) > 25)) { c = q; break; } } if (!c) c = cand[Math.floor(Math.random() * cand.length)]; used.push(c);
    makeObject(z, { k: 'shrine', type: kinds[i], x: c[0], z: c[1] }); } };
changeZone = wrap(changeZone, function (orig, ...a) { const r = orig(...a); try { if (G.zone && G.zone.id === 'rift') later(0.3, () => { try { D3F.placePylons(); } catch (e) { console.warn('pylons', e); } }); } catch (e) { } return r; });
damagePlayer = wrap(damagePlayer, function (orig, pkt, src, ...a) {
  if (d3buff('pyl_aegis') && !G.player.dead) { const p = G.player; if (!D3F._agT || G.time - D3F._agT > 0.5) { D3F._agT = G.time; UI.floatText(p.x, 2.4, p.z, L2('shielded', 'protejat'), '#d0a0ff'); } return 0; }
  return orig(pkt, src, ...a); });
// per frame: tempest bolts, pylon aura, cooldown reduction, haste end recalc
simStep = wrap(simStep, function (orig, dt, ...a) { const r = orig(dt, ...a);
  try { const p = G.player; if (!p || inTitle || !G.zone || p.dead) return r;
    D3F.cdAdj(p, 'ultCD', 'ult'); if (p.ultCDs) for (const k in p.ultCDs) D3F.cdAdj(p.ultCDs, k, 'u_' + k); D3F.cdAdj(p, 'potCd', 'pot');
    const act = Object.keys(PYL_GLYPH).filter(d3buff);
    if (D3F._hasteOn && !d3buff('pyl_haste')) recalc(p); D3F._hasteOn = d3buff('pyl_haste');
    if (act.length) { D3F.auraT -= dt; if (D3F.auraT <= 0) { D3F.auraT = 0.55; for (const k of act) FX.ring(p.x, p.z, parseInt(SHRINE[k].col.slice(1), 16), 1.6, 0.5); } }
    if (act.includes('pyl_storm')) { D3F.stT -= dt; if (D3F.stT <= 0) { D3F.stT = 0.35; const S = p.S, v = ((S.dmg[0] + S.dmg[1]) / 2) * 2.2 + p.level * 7; const ms = G.zone.monsters.filter(o => !o.dead && !o.ally && o.team !== 'p' && Math.hypot(o.x - p.x, o.z - p.z) < 9);
        for (let i = 0; i < 2 && ms.length; i++) { const o = ms.splice(Math.floor(Math.random() * ms.length), 1)[0]; FX.bolt(p.x, 2.2, p.z, o.x, 1, o.z, 0x8ad8ff); damageMonster(o, { light: v, _area: 1, _skk: 1 }, p); } } }
  } catch (e) { }
  return r; });

// ---------- 8. echo stones: drops and growth ----------
killMonster = wrap(killMonster, function (orig, m, src, ...a) { const was = !m.dead; const r = orig(m, src, ...a);
  try { const p = G.player, R = G.rift; if (!was || m.thrall) return r;
    if (m.uber) { const it = D3F.makeEcho(); later(1.2, () => spawnLoot(it, m.x, m.z, 0, 2)); }
    else if (m.tag === 'guardian' && R && R.done && !R._echo) { R._echo = 1; const first = !p.quests['echo1#'];
      if (first || chance(0.35)) { p.quests['echo1#'] = 1; const it = D3F.makeEcho(); const X = m.x, Z = m.z; later(1, () => spawnLoot(it, X, Z, 0, 2)); if (first) later(2.5, () => toast(L2('An Echo Stone! Keep it in your bag: it grows stronger each time you seal a rift.', 'O Piatră-ecou! Ține-o în rucsac: devine mai puternică de fiecare dată când închizi un rift.'), '#ff9a4a')); }
      const T = R.tier || 1, ups = []; for (const it of D3F.echoes(p)) { const L = it.elvl || 1; if (L >= ECHO_MAX) continue; const c = L < 2 * T ? 1 : clamp(1 - 0.15 * (L - 2 * T + 1), 0.1, 1); if (Math.random() < c) { it.elvl = L + 1; ups.push(`${it.name} → ${it.elvl}`); } }
      if (ups.length) { recalc(p); UI.dirty = true; later(1.8, () => { toast(L2('Echo stones grow: ', 'Pietrele-ecou cresc: ') + ups.join(', '), '#ff9a4a'); try { AudioSys.play('quest', 0.6); } catch (e) { } }); }
    } } catch (e) { console.warn('echo', e); }
  return r; });
// the bag decides which stones are active: check once a second
simStep = wrap(simStep, function (orig, dt, ...a) { const r = orig(dt, ...a); try { D3F.ekT = (D3F.ekT || 0) - dt; if (D3F.ekT <= 0 && !inTitle && G.player) { D3F.ekT = 1; const p = G.player, k = D3F.echoes(p).map(i => i.echo + i.elvl).join(); if (k !== D3F._ek) { D3F._ek = k; recalc(p); } } } catch (e) { } return r; });
window.__D3F = D3F; window.__ECHO = ECHO;
D3F.dbg = { dm: (...a) => damageMonster(...a), dp: (...a) => damagePlayer(...a), km: (...a) => killMonster(...a), uo: o => useObject(o), fx: (...a) => UI.floatText(...a) };
// v101: the game version, clearly at the top of the menu (under its title; the menu layout is rebuilt on first open)
setInterval(() => { try { const m = document.getElementById('menu'); if (!m || m.hidden) return; const h = m.querySelector('.box h2'); if (!h) return; let d = document.getElementById('mVer');
  if (!d) { d = document.createElement('span'); d.id = 'mVer'; d.style.cssText = 'display:block;font:600 14px Cinzel,serif;color:#e8d8b0;margin-top:2px;letter-spacing:.5px'; }
  if (d.parentNode !== h) h.appendChild(d); const t = (ro() ? 'Versiunea jocului: ' : 'Game version: ') + HM_VERSION; if (d.textContent !== t) d.textContent = t; } catch (e) { } }, 300);
