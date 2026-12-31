// ===================== v122: playing together =====================
// Revive a fallen friend by standing over them, rise beside a friend instead of in town (the leader no longer drags
// everyone home), support skills and party legendaries that reach other heroes, a "Comrades" bonus when heroes fight
// side by side (damage, defence, experience, magic find), a Comrades' Cache from bosses, twin sigils that let two
// heroes break a boss open, the Twin Oath Altars encounter and the Soulbound elite affix.
// Buffs travel inside every hero's state message (netAnimOut -> h.pb), so they work in a manual party, on a map
// kept by another player and on a map kept by the dedicated server, with no new message routes.
const PTY = {
  uid: Math.random().toString(36).slice(2, 7), seq: 0, seen: new Set(), share: {}, rv: 0, rvO: new Map(), inv: 0, tickT: 0,
  mods: { near: 0, zoneN: 0, dmg: 0, dr: 0, regen: 0 }, sig: null, sigMesh: null, altars: null, altarZone: null, downSeen: new Map(), inKill: false,
  R: 12, REV: 3, BOND_DMG: 8, BOND_DR: 6, XP: 15, MF: 25,
  id() { return this.uid + (++this.seq); },
  srv() { return typeof SRV !== 'undefined' && SRV.on; },
  auth() { return !NET.on() || NET.host(); }, // who owns the monsters here
  // other heroes on my map that I can see: party members (manual or automatic) and online-world ghosts
  allies() { const out = [], seen = new Set(); const add = g => { if (!g || !g.mesh || seen.has(g)) return; seen.add(g); out.push(g); };
    try { if (NET.on()) { if (NET.host()) { for (const P of NET.peers.values()) if (P.g && P.st && P.st.zk === NET.zk) add(P.g); } else for (const g of NET.ghosts.values()) add(g); } } catch (e) { }
    try { if (typeof ONL !== 'undefined' && ONL.on && G.zone && !isTownZ(G.zone.id)) for (const g of ONL.ghosts.values()) add(g); } catch (e) { }
    return out; },
  pbOf(g) { return g && g.pb && performance.now() - (g.pbT || 0) < 2000 ? g.pb : null; },
  dist(g) { const p = G.player; return Math.hypot(g.x - p.x, g.z - p.z); },
  // heroes the monster owner knows about (for sigils and taunts): its own hero and every guest's proxy
  heroes() { const out = []; const p = G.player; if (p && !this.srv()) out.push({ x: p.x, z: p.z, dead: p.dead, ref: p, name: p.name });
    if (NET.host()) for (const P of NET.peers.values()) if (P.st && P.st.zk === NET.zk) out.push({ x: P.proxy.x, z: P.proxy.z, dead: P.proxy.dead, ref: P.proxy, g: P.g, name: P.name });
    return out; },
  pkt(pkt, k) { if (k === 1 || !pkt) return pkt; const o = { ...pkt }; for (const key of ['phys', 'fire', 'cold', 'light', 'magic', 'pois', 'tide']) if (typeof o[key] === 'number') o[key] *= k; return o; },
  isBoss(m) { return !!(m && (m.boss || m.uber || m.tag === 'guardian')); },
};
const PL2 = (en, r) => (typeof ro === 'function' && ro()) ? r : en;

// ---------- party legendary powers ----------
Object.assign(LP, {
  oathbond: 'You and allies within 12 yards deal 12% more damage.',
  shieldsworn: 'You and allies within 12 yards take 12% less damage.',
  hearthsong: 'You and allies within 12 yards regenerate 1.5% life per second, and you revive fallen allies three times faster.',
  twinfang: 'While an ally fights within 12 yards, you deal 25% more damage.',
});
UNIQUES.push(
  { id: 'oathband', name: "Oathbinder's Band", base: 'ring', lvl: 10, power: 'oathbond', mods: { str: 10, dex: 10, life: 30, resAll: 10 }, lore: 'Two rings were forged from one oath. Nobody remembers who wore the other.' },
  { id: 'shieldsworn', name: 'The Shieldsworn Promise', base: 'kite', lvl: 14, power: 'shieldsworn', mods: { defPct: 90, life: 50, resAll: 15, block: 8 }, lore: '"Behind me." The last words of a hundred Wardens, and the first of a hundred more.' },
  { id: 'hearthlocket', name: "Hearthkeeper's Locket", base: 'amulet', lvl: 18, power: 'hearthsong', mods: { allSkills: 1, life: 60, mana: 40, resFire: 25 }, lore: 'It holds a coal from the first fire of Cinderwatch. It is still warm.' },
  { id: 'twinfang', name: 'Twinfang', base: 'wardbrand', lvl: 22, power: 'twinfang', mods: { ed: 140, ias: 15, str: 15, dex: 15 }, lore: 'A blade made to be swung beside another.' },
);
const PARTY_UNIQ = ['oathband', 'shieldsworn', 'hearthlocket', 'twinfang'];
function partyUnique(lvl) { const id = pick(PARTY_UNIQ), u = UNIQUES.find(x => x.id === id); if (!u || !BASES[u.base]) return null; const it = newItem(u.base, { ilvl: Math.max(lvl, u.lvl) }); makeUnique(it, u); return it; }

// ---------- what my hero shares with the others ----------
function ptyMine() { const p = G.player, out = {}, t = G.time; if (!p || p.dead) return null;
  try { for (const f of G.fields || []) if (f.banner && !f.remote && f.pid && f.zone === G.zone && f.until > t) { out.b = [f.pid, r1(f.x), r1(f.z), f.L, Math.round(f.until - t)]; break; } } catch (e) { }
  for (const k of ['h', 'w', 'r']) { const s = PTY.share[k]; if (s && t - s.t0 < 4) out[k] = s.v; }
  if (p.guard && p.guard.until > t && PTY.share.tg && t - PTY.share.tg < 8) out.t = r1(p.guard.until - t);
  try { const L = lpActive(p); const a = [L.has('oathbond') ? 12 : 0, L.has('shieldsworn') ? 12 : 0, L.has('hearthsong') ? 1.5 : 0, L.has('hearthsong') ? 3 : 1]; if (a[0] || a[1] || a[2] || a[3] > 1) out.a = a; } catch (e) { }
  return Object.keys(out).length ? out : null; }
netAnimOut = wrap(netAnimOut, function (orig, A) { const r = orig(A); try { if (G.player && A === G.player.anim) { const pb = ptyMine(); if (pb) r.pb = pb; } } catch (e) { } return r; });
netGhostState = wrap(netGhostState, function (orig, g, h) { const r = orig(g, h); try { if (g && h && 'a' in h) { g.pb = h.pb || null; g.pbT = performance.now(); } } catch (e) { } return r; });
// my casts that reach the others
EXTRA_SKILLS.rallybanner = wrap(EXTRA_SKILLS.rallybanner, function (orig, ...a) { const r = orig(...a); try { const f = G.fields.filter(f => f.banner && !f.remote).pop(); if (f) f.pid = PTY.id(); } catch (e) { } return r; });
EXTRA_SKILLS.ironchallenge = wrap(EXTRA_SKILLS.ironchallenge, function (orig, ...a) { const r = orig(...a); PTY.share.tg = G.time; return r; });
EXTRA_SKILLS.rimeguard = wrap(EXTRA_SKILLS.rimeguard, function (orig, p, L, ...a) { const r = orig(p, L, ...a); PTY.share.r = { t0: G.time, v: [PTY.id(), L, 60] }; return r; });
EXTRA_SKILLS.brinebarrier = wrap(EXTRA_SKILLS.brinebarrier, function (orig, p, ...a) { const r = orig(p, ...a); if (p.ward) PTY.share.w = { t0: G.time, v: [PTY.id(), 'brine', Math.round(p.ward.hp * 0.6), 40] }; return r; });
EXTRA_SKILLS.ossuaryward = wrap(EXTRA_SKILLS.ossuaryward, function (orig, p, ...a) { const r = orig(p, ...a); if (p.ward) PTY.share.w = { t0: G.time, v: [PTY.id(), 'bone', Math.round(p.ward.hp * 0.6), 40] }; return r; });

// ---------- what the others share with me ----------
function ptyBanner(id, x, z, L, left) {
  const g = new THREE.Group(); mk(geo('bpole', () => new THREE.CylinderGeometry(0.04, 0.05, 3, 6).translate(0, 1.5, 0)), M('bpoleM', { color: '#5a4026' }), g);
  const fl = mk(geo('bflag', () => new THREE.PlaneGeometry(0.9, 1.2).translate(0.45, 0, 0)), M('bflagM', { color: '#b02818', emissive: '#401008', ei: 0.5, side: 1 }), g, 0.05, 2.3, 0);
  glowSprite(0xffd070, 1.4, g, 2.9).material.opacity = 0.6; g.position.set(x, 0, z); G.zone.group.add(g);
  const f = addField({ banner: true, remote: true, pid: id, x, z, rad: 6, until: G.time + left, L, mesh: g, every: 1, fx: () => { fl.rotation.y = Math.sin(G.time * 3) * 0.3; },
    tick: () => { const P = G.player; if (!P.dead && Math.hypot(P.x - f.x, P.z - f.z) < 6) P.life = Math.min(P.S.maxLife, P.life + 2 + L); for (const a of G.summons) if (!a.dead && Math.hypot(a.x - f.x, a.z - f.z) < 6) a.life = Math.min(a.maxLife, a.life + 2 + L); } });
  return f; }
function ptyReceive(g) { const pb = PTY.pbOf(g), p = G.player; if (!pb || g.d || p.dead) return; const d = PTY.dist(g), who = g.name || '';
  if (pb.b && !PTY.seen.has(pb.b[0])) { PTY.seen.add(pb.b[0]); try { ptyBanner(pb.b[0], pb.b[1], pb.b[2], pb.b[3], pb.b[4]); } catch (e) { console.warn('banner', e); } }
  if (pb.h && !PTY.seen.has(pb.h[0]) && d < 10) { PTY.seen.add(pb.h[0]); const [, pct, dur] = pb.h; const cur = p.buffs.warhymn; if (!cur || cur.until < G.time || cur.pct <= pct) { p.buffs.warhymn = { until: G.time + dur, pct, remote: 1 }; PTY.share.hIgnore = G.time + dur; recalc(p); FX.ring(p.x, p.z, 0xffd060, 2.5, 0.6); toast(PL2(`${who}'s War Hymn: +${pct}% life and mana.`, `Imnul de luptă al lui ${who}: +${pct}% viață și mana.`), '#ffd060'); } }
  if (pb.w && !PTY.seen.has(pb.w[0]) && d < 8) { PTY.seen.add(pb.w[0]); const [, kind, hp, dur] = pb.w; if (!p.ward || !(p.ward.hp > hp)) { p.ward = kind === 'brine' ? { hp, until: G.time + dur, col: 0x5ad8ff } : { hp, until: G.time + dur }; p.wardMax = hp; FX.ring(p.x, p.z, kind === 'brine' ? 0x5ad8ff : 0xeadfc0, 2.2, 0.5); toast(PL2(`${who} shields you: a ward of ${hp}.`, `${who} te protejează: un scut de ${hp}.`), '#9ad8ff'); } }
  if (pb.r && !PTY.seen.has(pb.r[0]) && d < 8) { PTY.seen.add(pb.r[0]); const [, L, dur] = pb.r; const cur = p.buffs.rimeguard; if (!cur || cur.until < G.time || cur.L <= L) { p.buffs.rimeguard = { until: G.time + dur, L }; recalc(p); toast(PL2(`${who}'s Rimeguard covers you too.`, `Rimeguard-ul lui ${who} te acoperă și pe tine.`), '#a8e2ff'); } }
}
// my own War Hymn reaches the others (j9 sets it in a switch, so watch for a fresh one)
function ptyWatchHymn() { const p = G.player, H = p.buffs && p.buffs.warhymn; if (!H || H.remote || H.until <= G.time) return; if (PTY._hy !== H.until) { PTY._hy = H.until; PTY.share.h = { t0: G.time, v: [PTY.id(), H.pct, Math.round(H.until - G.time)] }; } }

// ---------- comrades: the bonus for fighting side by side ----------
function ptyUpdateMods() { const p = G.player, M = { near: 0, zoneN: 0, dmg: 0, dr: 0, regen: 0, twin: false };
  const al = PTY.allies(); for (const g of al) { const d = PTY.dist(g); if (d < 60) M.zoneN++; if (g.d || d > PTY.R) continue; M.near++; const pb = PTY.pbOf(g); if (pb && pb.a) { M.dmg += pb.a[0]; M.dr += pb.a[1]; M.regen += pb.a[2]; } }
  try { const L = lpActive(p); if (M.near) { if (L.has('oathbond')) M.dmg += 12; if (L.has('shieldsworn')) M.dr += 12; if (L.has('hearthsong')) M.regen += 1.5; if (L.has('twinfang')) M.twin = true; } } catch (e) { }
  if (M.near) { M.dmg += PTY.BOND_DMG; M.dr += PTY.BOND_DR; } M.dr = Math.min(40, M.dr); M.zoneN = Math.min(3, M.zoneN); PTY.mods = M; }
damageMonster = wrap(damageMonster, function (orig, m, pkt, src) {
  try { const p = G.player; let k = 1;
    if (src && (src === p || (src.team === 'p' && src.type === 'ally' && G.summons.includes(src))) && PTY.mods.near) { k *= 1 + PTY.mods.dmg / 100; if (PTY.mods.twin && src === p) k *= 1.25; }
    if (!m.puppet && m.ptyVuln > G.time) k *= 1.4;
    if (k !== 1) pkt = PTY.pkt(pkt, k);
    // Soulbound: the owner splits every wound between the bound foes
    if (!m.puppet && !PTY.sbGuard && m.mods && m.mods.includes('soulbound') && !m.dead && G.zone) { const mates = G.zone.monsters.filter(o => o !== m && !o.dead && !o.puppet && o.mods && o.mods.includes('soulbound') && Math.hypot(o.x - m.x, o.z - m.z) < 16);
      if (mates.length) { const share = PTY.pkt(pkt, 1 / (mates.length + 1)); PTY.sbGuard = true; try { for (const o of mates) { orig(o, share, src); if (Math.random() < 0.3) FX.burst(o.x, 1.2, o.z, 0xffd27a, 6, 2, { size: 0.25 }); } } finally { PTY.sbGuard = false; } return orig(m, share, src); } }
  } catch (e) { console.warn('pty dmg', e); }
  return orig(m, pkt, src); });
damagePlayer = wrap(damagePlayer, function (orig, pkt, src) { if (PTY.inv > G.time) return 0; if (PTY.mods.near && PTY.mods.dr) pkt = PTY.pkt(pkt, 1 - PTY.mods.dr / 100); return orig(pkt, src); });
killMonster = wrap(killMonster, function (orig, ...a) { PTY.inKill = true; try { return orig(...a); } finally { PTY.inKill = false; } });
gainXP = wrap(gainXP, function (orig, v) { if (PTY.inKill && PTY.mods.zoneN) v = Math.round(v * (1 + PTY.XP * PTY.mods.zoneN / 100)); return orig(v); });
dropFrom = wrap(dropFrom, function (orig, m) { const n = PTY.mods.zoneN, p = G.player; if (!n || !p.S) return orig(m);
  const mf = p.S.mf, gf = p.S.gf; p.S.mf = (mf || 0) + PTY.MF * n; p.S.gf = (gf || 0) + 20 * n;
  try { orig(m); } finally { p.S.mf = mf; p.S.gf = gf; }
  try { if (PTY.isBoss(m)) { const lv = m.lvl, z = G.zone, list = [genGear(lv + 2, 300, chance(0.5) ? 'set' : 'unique'), genGear(lv + 2, 260, 'rare'), makeRune(pick(['quel', 'morr', 'skarn']))]; if (chance(0.35)) list.push(partyUnique(lv)); if (chance(0.25)) { p.riftKeys = (p.riftKeys || 0) + 1; later(1.6, () => toast(PL2('The cache also holds a Rift Key.', 'Prada conține și o Cheie de Rift.'), '#d070ff')); }
      list.filter(Boolean).forEach((it, i) => later(1.2 + i * 0.12, () => { if (G.zone === z) spawnLoot(it, m.x, m.z, 0, 2.5); })); later(1.1, () => { if (G.zone === z) { FX.burst(m.x, 1.5, m.z, 0x9fe39f, 90, 6, { size: 0.45 }); toast(PL2("Comrades' Cache: the party earns extra spoils.", 'Prada camarazilor: echipa primește loot în plus.'), '#9fe39f'); } }); }
    else if ((m.unique || m.champ) && chance(0.04 * n)) { const it = partyUnique(m.lvl); if (it) spawnLoot(it, m.x, m.z); } } catch (e) { console.warn('cache', e); }
});
BUFFBAR.list = wrap(BUFFBAR.list, function (orig, p) { const L = orig.call(this, p); try { const M = PTY.mods; if (M.near) L.unshift({ key: 'comrades', icon: this.svg('<circle cx="17" cy="16" r="6" fill="#9fe39f"/><circle cx="31" cy="16" r="6" fill="#9fe39f"/><path d="M7 38 Q17 22 24 32 Q31 22 41 38Z" fill="#9fe39f"/>', '#0c1a0c'), until: G.time + 99, noTime: true,
  name: PL2(`Comrades: +${Math.round(M.dmg)}% damage, ${Math.round(M.dr)}% less damage taken, +${PTY.XP * M.zoneN}% experience, +${PTY.MF * M.zoneN}% magic find`, `Camarazi: +${Math.round(M.dmg)}% damage, ${Math.round(M.dr)}% damage primit în minus, +${PTY.XP * M.zoneN}% experiență, +${PTY.MF * M.zoneN}% șansă de iteme magice`) }); } catch (e) { } return L; });

// ---------- revive, and rising beside a friend ----------
function ptyRevive(by) { const p = G.player; if (!p.dead) return; p.dead = false; p.anim = newAnim(); p.pois = null; p.chill = 0; recalc(p); p.life = Math.round(p.S.maxLife * 0.5); p.mana = Math.round(p.S.maxMana * 0.5); p.stam = p.S.maxStam;
  PTY.inv = G.time + 2.5; PTY.rv = 0; $('#death').hidden = true; FX.burst(p.x, 1, p.z, 0x9fe39f, 80, 5, { up: 1.2, size: 0.4 }); FX.ring(p.x, p.z, 0x9fe39f, 3, 0.8); AudioSys.play('level', 0.7);
  toast(PL2(`${by} pulls you back to your feet.`, `${by} te ridică din nou în picioare.`), '#9fe39f'); }
function ptyAliveAlly() { let best = null, bd = 1e9; for (const g of PTY.allies()) { if (g.d) continue; const d = PTY.dist(g); if (d < bd) { bd = d; best = g; } } return bd < 90 ? best : null; }
respawn = wrap(respawn, function (orig, ...a) { const p = G.player, g = !p.hardcore && ptyAliveAlly(); if (!g) return orig(...a);
  const lost = Math.floor((p.gold || 0) * 0.1); p.gold -= lost; $('#death').hidden = true; p.dead = false; p.anim = newAnim(); p.pois = null; p.chill = 0; recalc(p); p.life = p.S.maxLife; p.mana = p.S.maxMana; p.stam = p.S.maxStam;
  try { if (typeof TALES !== 'undefined') TALES.pend = null; } catch (e) { }
  for (let i = 0; i < 20; i++) { const x = g.x + rnd(-1.5, 1.5), z = g.z + rnd(-1.5, 1.5); if (circleFree(x, z, 0.45) || i === 19) { p.x = x; p.z = z; break; } } p.cmd = null; PTY.inv = G.time + 2;
  FX.ring(p.x, p.z, 0xffd060, 2.5, 0.6); toast(PL2(`You rise beside ${g.name}.`, `Te ridici lângă ${g.name}.`) + (lost ? PL2(` You lost ${lost} gold.`, ` Ai pierdut ${lost} aur.`) : ''), '#c9a463'); saveGame(); });
function ptyReviveTick(dt) { const p = G.player, al = PTY.allies();
  if (p.dead && !p.hardcore) { let sp = 0, who = ''; for (const g of al) { if (g.d || PTY.dist(g) > 2.4) continue; const pb = PTY.pbOf(g); const s = pb && pb.a ? pb.a[3] : 1; if (s > sp) { sp = s; who = g.name; } }
    PTY.rv = sp ? PTY.rv + dt * sp : Math.max(0, PTY.rv - dt * 0.5); PTY.rvWho = who; if (PTY.rv >= PTY.REV) ptyRevive(who || PL2('An ally', 'Un aliat')); }
  else PTY.rv = 0;
  // my side: standing over a fallen ally (they revive themselves when they see me there)
  let mine = 1; try { if (lpActive(p).has('hearthsong')) mine = 3; } catch (e) { }
  const live = new Set(); if (!p.dead) for (const g of al) { if (!g.d || PTY.dist(g) > 2.4) continue; live.add(g); const v = (PTY.rvO.get(g) || 0) + dt * mine; PTY.rvO.set(g, v); if (Math.random() < dt * 20) FX.add.emit(g.x + rnd(-.6, .6), 0.2, g.z + rnd(-.6, .6), 0, 1.4, 0, 0x9fe39f, 0.3, 0.8); }
  for (const g of [...PTY.rvO.keys()]) if (!live.has(g)) PTY.rvO.delete(g);
  // a friend falls
  for (const g of al) { const was = PTY.downSeen.get(g); if (g.d && !was && !p.dead) toast(PL2(`${g.name} has fallen! Stand over them for ${PTY.REV} seconds to revive them.`, `${g.name} a căzut! Stai lângă el ${PTY.REV} secunde ca să-l reînvii.`), '#ff9a7a'); PTY.downSeen.set(g, !!g.d); }
  ptyReviveUI(al); }
function ptyReviveUI(al) { const p = G.player; let el = $('#ptyRev'); let txt = '', k = 0;
  if (p.dead && PTY.rv > 0) { txt = PL2(`${PTY.rvWho || 'An ally'} is reviving you…`, `${PTY.rvWho || 'Un aliat'} te reînvie…`); k = PTY.rv / PTY.REV; }
  else for (const [g, v] of PTY.rvO) { txt = PL2(`Reviving ${g.name}…`, `Îl reînvii pe ${g.name}…`); k = Math.min(1, v / PTY.REV); break; }
  if (!txt) { if (el) el.hidden = true; } else { if (!el) { el = document.createElement('div'); el.id = 'ptyRev'; el.innerHTML = '<span></span><i><b></b></i>'; document.body.appendChild(el); } el.hidden = false; el.querySelector('span').textContent = txt; el.querySelector('b').style.width = Math.round(k * 100) + '%'; }
  // the death screen: with a friend nearby it becomes a small bar so you can watch them come for you
  const d = $('#death'); if (!d) return; const has = p.dead && !p.hardcore && !!ptyAliveAlly(); d.classList.toggle('pty', has);
  let m = d.querySelector('.ptyD'); if (has && !m) { m = document.createElement('div'); m.className = 'ptyD'; d.insertBefore(m, d.querySelector('button')); } if (m) { m.hidden = !has; if (has) m.textContent = PL2('A friend can revive you: they have to stand over you for 3 seconds. Or rise now beside them (you lose 10% of your gold).', 'Un prieten te poate reînvia: trebuie să stea lângă tine 3 secunde. Sau ridică-te acum lângă el (pierzi 10% din aur).'); }
  const b = $('#bRespawn'); if (b) { if (has) { if (!b.dataset.pt) { b.dataset.pt = b.textContent; } b.textContent = PL2('Rise beside your friend', 'Ridică-te lângă prieten'); } else if (b.dataset.pt) { b.textContent = b.dataset.pt; delete b.dataset.pt; } } }

// ---------- taunts: Iron Challenge makes foes choose the Warden ----------
pickTarget = wrap(pickTarget, function (orig, m) { const r = orig(m); try { if (!NET.host() || !NET.peers.size) return r; const p = G.player;
  if (!PTY.srv() && !p.dead && p.guard && p.guard.until > G.time && PTY.share.tg && G.time - PTY.share.tg < 8) { const d = Math.hypot(p.x - m.x, p.z - m.z); if (d < 12) return [p, d]; }
  for (const P of NET.peers.values()) { const q = P.proxy, pb = PTY.pbOf(P.g); if (!pb || !(pb.t > 0) || q.dead) continue; const d = Math.hypot(q.x - m.x, q.z - m.z); if (d < 12) return [q, d]; } } catch (e) { } return r; });

// ---------- twin sigils: two heroes break a boss open ----------
function ptySigDraw(a, b, dur) { ptySigClear(); const z = G.zone; if (!z || !z.group) return; const grp = new THREE.Group();
  for (const [x, y] of [a, b]) { const s = new THREE.Group(); const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.65, 40), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.85, depthWrite: false, side: 2 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.07; s.add(ring); const disc = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0.18, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.06; s.add(disc);
    const gl = glowSprite(0xffd27a, 2.4, s, 0.6); gl.material.opacity = 0.5; s.position.set(x, 0, y); s.userData = { ring, disc, gl, x, z: y }; grp.add(s); }
  z.group.add(grp); PTY.sigMesh = { grp, z, until: G.time + dur }; }
function ptySigClear() { const S = PTY.sigMesh; if (S) { try { S.z.group.remove(S.grp); } catch (e) { } } PTY.sigMesh = null; }
function ptySigVisual() { const S = PTY.sigMesh; if (!S) return; if (S.z !== G.zone || G.time > S.until) { ptySigClear(); return; }
  const pts = [{ x: G.player.x, z: G.player.z, d: G.player.dead }, ...PTY.allies().map(g => ({ x: g.x, z: g.z, d: g.d }))];
  for (const s of S.grp.children) { const u = s.userData, on = pts.some(h => !h.d && Math.hypot(h.x - u.x, h.z - u.z) < 1.7); u.ring.material.color.set(on ? 0x9fe39f : 0xffd27a); u.disc.material.opacity = on ? 0.35 : 0.14 + 0.08 * Math.sin(G.time * 6); u.ring.rotation.z += 0.02; } }
function ptySend(d) { try { if (NET.host()) for (const id of NET.peers.keys()) NET.tx.send(id, { t: 'pty', zk: NET.zk, ...d }); } catch (e) { } }
function ptySpot(m, ang, dist) { for (let i = 0; i < 24; i++) { const a = ang + (i ? rnd(-0.8, 0.8) : 0), d = dist + (i ? rnd(-2, 1.5) : 0), x = m.x + Math.cos(a) * d, z = m.z + Math.sin(a) * d; if (walkW(x, z) && circleFree(x, z, 0.6)) return [r1(x), r1(z)]; } return null; }
function ptySigTick(dt) { if (!NET.host() || !NET.peers.size || !G.zone) { if (PTY.sig) PTY.sig = null; return; }
  const H = PTY.heroes().filter(h => !h.dead); const S = PTY.sig;
  if (S) { const m = S.m; if (m.dead || G.zone !== S.z) { PTY.sig = null; ptySigClear(); ptySend({ e: 'sigx', q: 1 }); return; }
    const onA = H.filter(h => Math.hypot(h.x - S.a[0], h.z - S.a[1]) < 1.7), onB = H.filter(h => Math.hypot(h.x - S.b[0], h.z - S.b[1]) < 1.7);
    if (onA.length && onB.length && (onA.length > 1 || onB.length > 1 || onA[0] !== onB[0])) { PTY.sig = null; ptySigClear(); m.ptyVuln = G.time + 8; m.status.stun = Math.max(m.status.stun || 0, 3); m.busy = 0; m._sigT = rnd(24, 30);
      ptySend({ e: 'sigok', x: r1(m.x), z: r1(m.z), n: m.name || '' }); ptySigWin(m.x, m.z, m.name); return; }
    if (G.time > S.until) { PTY.sig = null; ptySigClear(); m._sigT = rnd(18, 24); ptySend({ e: 'sigx' }); } return; }
  if (H.length < 2) return;
  for (const m of G.zone.monsters) { if (m.dead || m.puppet || !PTY.isBoss(m) || m.state === 'idle' || m.life > m.maxLife * 0.97) continue;
    m._sigT = (m._sigT ?? rnd(8, 12)) - dt; if (m._sigT > 0) continue; const ang = Math.random() * TAU, a = ptySpot(m, ang, 7), b = ptySpot(m, ang + Math.PI, 7); if (!a || !b) { m._sigT = 4; continue; }
    PTY.sig = { m, a, b, z: G.zone, until: G.time + 10 }; ptySigDraw(a, b, 10); ptySend({ e: 'sig', a, b, d: 10 }); ptySigAnnounce(); break; } }
function ptySigAnnounce() { toast(PL2('Twin sigils flare beside the boss! One hero on each, at the same time, breaks its guard.', 'Două sigilii gemene se aprind lângă boss! Câte un erou pe fiecare, în același timp, îi sparge garda.'), '#ffd27a'); AudioSys.play('shrine', 0.7); }
function ptySigWin(x, z, n) { FX.burst(x, 2, z, 0xffd27a, 140, 8, { size: 0.55 }); FX.ring(x, z, 0xffd27a, 8, 0.9); G.shake = 0.35; AudioSys.play('boom', 0.6);
  toast(PL2(`${n || 'The boss'} is Sundered! Stunned, and takes 40% more damage for 8 seconds.`, `${n || 'Bossul'} e Spart! E amețit și primește cu 40% mai mult damage timp de 8 secunde.`), '#ffd27a'); }
netGuestMsg = wrap(netGuestMsg, function (orig, d) { if (d && d.t === 'pty') { try { if (d.zk !== undefined && d.zk !== NET.zk) return;
  if (d.e === 'sig') { ptySigDraw(d.a, d.b, d.d || 10); ptySigAnnounce(); } else if (d.e === 'sigok') { ptySigClear(); ptySigWin(d.x, d.z, d.n); } else if (d.e === 'sigx') ptySigClear(); } catch (e) { console.warn('pty msg', e); } return; } return orig(d); });
changeZone = wrap(changeZone, function (orig, ...a) { PTY.sig = null; ptySigClear(); PTY.altars = null; return orig(...a); });

// ---------- Soulbound elites ----------
CHAMP_MODS.soulbound = { name: 'Soulbound', desc: 'shares every wound with its bound kin' };
function ptySoulTick() { if (!G.zone) return; const L = G.zone.monsters.filter(m => !m.dead && m.mods && m.mods.includes('soulbound') && m.mesh && m.mesh.visible); if (L.length < 2) return;
  for (const m of L) { let o = null, bd = 16; for (const n of L) { if (n === m) continue; const d = Math.hypot(n.x - m.x, n.z - m.z); if (d < bd) { bd = d; o = n; } } if (!o) continue;
    const t = Math.random(); FX.add.emit(m.x + (o.x - m.x) * t, 1.3, m.z + (o.z - m.z) * t, 0, 0.2, 0, 0xffd27a, 0.22, 0.5); } }

// ---------- the Twin Oath Altars ----------
ENC.NAME.ev_twin = ['The Twin Oath', 'Jurământul geamăn'];
planEvents = wrap(planEvents, function (orig, z, floorTiles, far, act) { orig(z, floorTiles, far, act);
  try { if (!(PTY.forceTwin || chance(0.18))) return; const s = ENC.spot(z, floorTiles, far, []); if (!s) return; const [x, y] = s;
    let t = null; for (let i = 0; i < 60 && !t; i++) { const a = Math.random() * TAU, d = 4 + Math.random(), X = Math.round(x + Math.cos(a) * d), Y = Math.round(y + Math.sin(a) * d); let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (!isWalk(z, X + dx, Y + dy)) { ok = false; break; } if (ok) t = [X, Y]; }
    if (!t) return; for (const q of [s, t]) { z.spec.objects.push({ k: 'ev_altar', x: tw(q[0]), z: tw(q[1]), rot: Math.random() * TAU, act }); block(z, q[0], q[1]); } } catch (e) { console.warn('twin', e); } });
extraObject = wrap(extraObject, function (orig, o, s) { if (s.k !== 'ev_altar') return orig(o, s);
  const g = new THREE.Group(); const b = buildProp('brazier'); b.scale.setScalar(1.05); g.add(b);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.8, 36), new THREE.MeshBasicMaterial({ color: 0x8a7aff, transparent: true, opacity: 0.55, depthWrite: false, side: 2 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
  const gl = glowSprite(0x8a7aff, 2.4, g, 1.4); gl.material.opacity = 0.45; g.userData.ring = ring; g.userData.glow = gl; o.label = PL2('Twin Oath Altar', 'Altarul Jurământului Geamăn'); o.rad = 1.0; return g; });
OBJ_USE.ev_altar = o => { toast(PL2('Two altars, one oath. Stand on both at the same time, or light one and reach the other within 6 seconds.', 'Două altare, un singur jurământ. Stați pe amândouă în același timp, sau aprinde unul și ajungi la celălalt în 6 secunde.'), '#b8a8ff'); };
function ptyAltarTick() { const z = G.zone; if (!z) return; if (PTY.altarZone !== z || !PTY.altars) { PTY.altarZone = z; PTY.altars = (z.objects || []).filter(o => o.k === 'ev_altar'); for (const o of PTY.altars) { let best = null, bd = 16; for (const q of PTY.altars) { if (q === o) continue; const d = Math.hypot(q.x - o.x, q.z - o.z); if (d < bd) { bd = d; best = q; } } o.pair = best; } }
  if (!PTY.altars.length) return; const p = G.player; const pts = [{ x: p.x, z: p.z, d: p.dead }, ...PTY.allies().map(g => ({ x: g.x, z: g.z, d: g.d }))];
  if (NET.host()) for (const h of PTY.heroes()) pts.push({ x: h.x, z: h.z, d: h.dead });
  for (const o of PTY.altars) { if (!o.pair || o.done) continue; if (pts.some(h => !h.d && Math.hypot(h.x - o.x, h.z - o.z) < 1.9)) { if (!(o.lit > G.time)) { AudioSys.play('shrine', 0.5, o.x, o.z); FX.burst(o.x, 1.4, o.z, 0xb8a8ff, 30, 3); } o.lit = G.time + 6; }
    const on = o.lit > G.time, u = o.mesh && o.mesh.userData; if (u && u.ring) { u.ring.material.color.set(on ? 0xffd27a : 0x8a7aff); u.glow.material.color.set(on ? 0xffd27a : 0x8a7aff); u.glow.material.opacity = on ? 0.8 : 0.45; }
    o.label = on ? PL2(`Twin Oath Altar (lit · ${Math.ceil(o.lit - G.time)}s)`, `Altarul Jurământului Geamăn (aprins · ${Math.ceil(o.lit - G.time)}s)`) : PL2('Twin Oath Altar', 'Altarul Jurământului Geamăn'); }
  for (const o of PTY.altars) { const q = o.pair; if (!q || o.done || !(o.lit > G.time && q.lit > G.time)) continue; o.done = q.done = true;
    for (const a of [o, q]) { a.label = PL2('Twin Oath Altar (sworn)', 'Altarul Jurământului Geamăn (jurat)'); const u = a.mesh && a.mesh.userData; if (u && u.ring) { u.ring.visible = false; u.glow.material.opacity = 0.2; } }
    const mx = (o.x + q.x) / 2, mz = (o.z + q.z) / 2; FX.ring(mx, mz, 0xffd27a, 6, 1); G.shake = 0.25;
    toast(PL2('The Oathsworn Twins rise! Their wounds are shared: strike them both.', 'Gemenii Jurați se ridică! Își împart rănile: loviți-i pe amândoi.'), '#ffd27a'); AudioSys.play('roar', 0.6);
    if (PTY.auth()) { const lv = evLevel() + 2, ks = evKinds(), names = [PL2('Vael the Oathsworn', 'Vael cel Jurat'), PL2('Ysra the Oathsworn', 'Ysra cea Jurată')]; const extra = pick(Object.keys(CHAMP_MODS).filter(k => k !== 'soulbound'));
      [o, q].forEach((a, i) => { const [X, Z] = ENC.around(a, 1.5, 3); const m = spawnMonster(G.zone, ks[i % ks.length], X, Z, lv, { name: names[i], unique: true, mods: ['soulbound', extra], tag: 'twins' }); m.life = m.maxLife = Math.round(m.maxLife * 1.8); m.state = 'chase'; m.aggro = 30; try { m.rig.root.scale.multiplyScalar(1.2); } catch (e) { } }); } } }
TAG_KILL.twins = m => { try { if (G.zone.monsters.some(o => o !== m && !o.dead && o.tag === 'twins')) { toast(PL2('One twin falls. The other still carries the oath!', 'Un geamăn cade. Celălalt încă poartă jurământul!'), '#ffd27a'); return; }
  const alt = (PTY.altars || []).slice().sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0] || m; ENC.loot({ x: alt.x, z: alt.z }, true); ENC.tale('ev_twin');
  toast(PL2('The oath is kept. The twins kneel together and fade, leaving their spoils for you.', 'Jurământul e ținut. Gemenii îngenunchează împreună și se sting, lăsându-vă prada.'), '#ffd27a'); } catch (e) { console.warn('twins', e); } };

// ---------- the clock ----------
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); try { if (!G.player || !G.zone || inTitle) return r;
  PTY.tickT -= dt; if (PTY.tickT <= 0) { PTY.tickT = 0.2; ptyUpdateMods(); ptyWatchHymn(); for (const g of PTY.allies()) ptyReceive(g); const p = G.player; if (!p.dead && PTY.mods.near && PTY.mods.regen) p.life = Math.min(p.S.maxLife, p.life + p.S.maxLife * PTY.mods.regen / 100 * 0.2); ptySoulTick(); }
  ptyReviveTick(dt); ptySigTick(dt); ptySigVisual(); ptyAltarTick(); } catch (e) { if (!PTY.err) { PTY.err = 1; console.warn('party', e); } } return r; });
{ const st = document.createElement('style'); st.textContent = `
#ptyRev{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:60;background:#000b;border:1px solid #4a7a4a;border-radius:6px;padding:6px 14px;color:#cfeccf;font:15px Grenze,Georgia,serif;text-align:center;pointer-events:none;min-width:200px}
#ptyRev i{display:block;height:6px;background:#102010;margin-top:4px;border-radius:3px;overflow:hidden}#ptyRev b{display:block;height:100%;background:#9fe39f;width:0}
#death.pty{inset:auto 0 0 0;background:linear-gradient(transparent,rgba(40,0,0,.8));padding:22px 16px 18px;gap:8px;pointer-events:none}#death.pty h2{font-size:22px;margin:0}#death.pty>div{font-size:14px;text-align:center;max-width:560px}#death.pty>div:not(.ptyD){display:none}#death.pty button{pointer-events:auto}
#death .ptyD{color:#cfeccf}`; document.head.appendChild(st); }
try { for (const [a, b] of [[LP.oathbond, 'Tu și aliații aflați la cel mult 12 metri dați cu 12% mai mult damage.'], [LP.shieldsworn, 'Tu și aliații aflați la cel mult 12 metri primiți cu 12% mai puțin damage.'],
  [LP.hearthsong, 'Tu și aliații aflați la cel mult 12 metri regenerați 1,5% viață pe secundă, iar tu reînvii aliații de trei ori mai repede.'], [LP.twinfang, 'Cât timp un aliat luptă la cel mult 12 metri, dai cu 25% mai mult damage.'],
  ['Soulbound', 'Legat de suflet'], ['shares every wound with its bound kin', 'își împarte fiecare rană cu frații legați de el'], ['Twin Oath Altar', 'Altarul Jurământului Geamăn']]) LANGX.map.set(a, b); } catch (e) { }
// the party window explains what playing together gives
netRender = wrap(netRender, function (orig, ...a) { const r = orig(...a); try { const el = $('#pParty'); if (el && !el.hidden && !el.querySelector('.pbonus')) { const d = document.createElement('div'); d.className = 'phint pbonus';
  d.textContent = PL2('Together: +8% damage and 6% less damage taken near each other, +15% experience and +25% magic find for each friend on the map, an extra cache from every boss, and you can revive each other by standing over a fallen friend.', 'Împreună: +8% damage și 6% damage primit în minus când sunteți aproape, +15% experiență și +25% șansă de iteme magice pentru fiecare prieten de pe hartă, o pradă în plus de la fiecare boss, și vă puteți reînvia stând lângă prietenul căzut.'); el.appendChild(d); } } catch (e) { } return r; });
window.__PTY = { PTY, ptyRevive, partyUnique, ptyAltarTick, revive: () => ptyRevive('test') };
window.__PTYT = { cast: (k, L) => { const p = G.player; return EXTRA_SKILLS[k](p, L, p.S, p.x + 1, p.z, null, 1, 1, 0); }, altar: ([x, z]) => makeObject(G.zone, { k: 'ev_altar', x, z, rot: 0 }) };
