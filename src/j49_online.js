// ===================== v47: online world (shared towns, who's online, chat, trading) =====================
// Everyone keeps their own game and save. While online, every town is the same for all players, so heroes in the
// same town see each other walk around. The first player online becomes the relay ("hub") for everyone; if they
// leave, another player takes over by itself. Trades are two-step (both accept the same offers) and both games save
// right after the swap, locally and to the Google account when signed in.
const ONL = { on: false, want: false, hub: false, myId: '', players: new Map(), ghosts: new Map(), tx: null, sendT: 0, rosT: 0, chat: [], unread: 0, trade: null, retryT: null, MAXCHAT: 60 };
const isTownZ = id => !!(ZONES[id] && ZONES[id].mood === 'town');
const shareZ = id => !!(ZONES[id] && id !== 'rift'); // every map but the rifts is the same for all players
const HUBID = 'hollowmarch-v1-world';

// ---- shared towns: towns are built from one fixed seed so every player walks the same streets ----
const TOWN_SEED = 424242;
function withTownSeed(z, fn) { if (!z || !shareZ(z.id || z)) return fn(); const s = G.seed; G.seed = TOWN_SEED; try { return fn(); } finally { G.seed = s; } }
generateZone = wrap(generateZone, function (orig, id) { return withTownSeed(id, () => orig(id)); });
buildZone = wrap(buildZone, function (orig, z) { return withTownSeed(z, () => orig(z)); });
populateZone = wrap(populateZone, function (orig, z) { return withTownSeed(z, () => orig(z)); });

// ---- transport with hub election (PeerJS, or BroadcastChannel when hollowmarch_netlocal=1 for tests) ----
function worldTransport(ev) {
  let local = false; try { local = localStorage.getItem('hollowmarch_netlocal') === '1'; } catch (e) { }
  if (local) {
    const bc = new BroadcastChannel('hmworld'), me = 'w' + Math.random().toString(36).slice(2, 8); let hub = false, hubId = null, closed = false, decided = false;
    bc.onmessage = e => { const m = e.data; if (closed) return;
      if (m.ping && hub) { bc.postMessage({ pong: 1, f: me, t: m.f }); return; }
      if (m.t !== me) return;
      if (m.pong && !decided) { decided = true; hubId = m.f; ev.role(false, me); bc.postMessage({ f: me, t: hubId, hello: 1 }); return; }
      if (m.hello && hub) { ev.join(m.f); return; }
      if (m.bye) { if (hub) ev.leave(m.f); else ev.lost(); return; }
      ev.msg(hub ? m.f : 'hub', m.d); };
    bc.postMessage({ ping: 1, f: me }); setTimeout(() => { if (!decided && !closed) { decided = true; hub = true; ev.role(true, me); } }, 350);
    // v98 direct player-to-player links (test stand-in for PeerJS data channels)
    const bd = new BroadcastChannel('hmdirect'), dl = new Map();
    const mk = id => { const h = {}; const c = { peer: id, open: true, on(e, fn) { (h[e] = h[e] || []).push(fn); if (e === 'open') setTimeout(fn, 0); }, send(d) { if (!closed && c.open) bd.postMessage({ f: me, t: id, d }); }, close() { if (!c.open) return; c.open = false; dl.delete(id); bd.postMessage({ f: me, t: id, x: 1 }); (h.close || []).forEach(fn => fn()); }, _e(e, x) { (h[e] || []).forEach(fn => fn(x)); } }; dl.set(id, c); return c; };
    bd.onmessage = e => { const m = e.data; if (closed || m.t !== me) return; let c = dl.get(m.f); if (m.x) { if (c) { c.open = false; dl.delete(m.f); c._e('close'); } return; } if (!c) { c = mk(m.f); ev.direct && ev.direct(c); } c._e('data', m.d); };
    return { dial(id) { return dl.get(id) || mk(id); }, send(to, d) { if (closed) return; bc.postMessage({ f: me, t: hub ? to : hubId, d }); }, close() { if (closed) return; for (const c of [...dl.values()]) c.close(); bd.close(); closed = true; if (hub) for (const id of ONL.players.keys()) bc.postMessage({ f: me, t: id, bye: 1 }); else if (hubId) bc.postMessage({ f: me, t: hubId, bye: 1 }); bc.close(); } };
  }
  const conns = new Map(); let peer = null, closed = false, hub = false;
  const bind = (id, c) => { conns.set(id, c); c.on('data', d => { if (!closed) ev.msg(hub ? id : 'hub', d); }); c.on('close', () => { conns.delete(id); if (closed) return; if (hub) ev.leave(id); else ev.lost(); }); c.on('error', () => { }); };
  netLoadPeer().then(() => {
    if (closed) return;
    const asClient = () => { try { peer && peer.destroy(); } catch (e) { } peer = new Peer({ debug: 0 });
      peer.on('connection', c => { if (c.metadata && c.metadata.d && ev.direct) ev.direct(c); else try { c.close(); } catch (e) { } });
      peer.on('open', id => { if (closed) return; const c = peer.connect(HUBID, { reliable: true, serialization: 'json' }); c.on('open', () => { hub = false; bind('hub', c); ev.role(false, id); }); setTimeout(() => { if (!conns.size && !closed) ev.lost(); }, 12000); });
      peer.on('error', e => { if (closed) return; if (e.type === 'peer-unavailable') ev.lost(); else ev.error(e); }); };
    peer = new Peer(HUBID, { debug: 0 });
    peer.on('open', id => { if (closed) return; hub = true; ev.role(true, id); peer.on('connection', c => { if (c.metadata && c.metadata.d) { if (ev.direct) ev.direct(c); return; } c.on('open', () => { if (conns.size >= 60) { c.close(); return; } bind(c.peer, c); ev.join(c.peer); }); }); });
    peer.on('error', e => { if (closed) return; if (e.type === 'unavailable-id') asClient(); else if (!hub) ev.error(e); });
    peer.on('disconnected', () => { if (!closed && hub) try { peer.reconnect(); } catch (e) { } });
  }).catch(e => ev.error(e));
  return { dial(id) { if (closed || !peer || peer.destroyed) return null; try { return peer.connect(id, { reliable: false, serialization: 'json', metadata: { d: 1 } }); } catch (e) { return null; } },
    send(to, d) { const c = conns.get(hub ? to : 'hub'); if (c && c.open) try { c.send(d); } catch (e) { } }, close() { closed = true; for (const c of conns.values()) try { c.close(); } catch (e) { } try { peer && peer.destroy(); } catch (e) { } } };
}

// ---- connect / disconnect ----
function onlineStart() {
  if (ONL.tx || !G.player) return; ONL.want = true; ONL.players.clear();
  ONL.tx = worldTransport({
    role: (hub, id) => { ONL.hub = hub; ONL.myId = id; ONL.on = true; worldRender(); worldBadge(); },
    join: id => { /* their first 'me' message registers them */ },
    leave: id => worldDrop(id),
    lost: () => { onlineStop(true); if (ONL.want) { clearTimeout(ONL.retryT); ONL.retryT = setTimeout(() => { if (ONL.want && G.player && !inTitle) onlineStart(); }, typeof SRV !== 'undefined' && SRV.on ? 300 + Math.random() * 500 : 1500 + Math.random() * 3000); } },
    error: e => { console.warn('online', e && e.type); onlineStop(true); if (ONL.want) { clearTimeout(ONL.retryT); ONL.retryT = setTimeout(() => { if (ONL.want && G.player && !inTitle) onlineStart(); }, typeof SRV !== 'undefined' && SRV.on ? 3000 : 20000); } },
    msg: (from, d) => ONL.hub ? worldHubMsg(from, d) : worldClientMsg(d),
    direct: c => { try { dirAccept(c); } catch (e) { } },
  });
}
function onlineStop(keepWant) {
  if (!keepWant) { ONL.want = false; clearTimeout(ONL.retryT); if (NET.auto) netQuit(); }
  if (ONL.trade) tradeCancel('Connection lost.', true);
  try { ONL.tx && ONL.tx.close(); } catch (e) { } ONL.tx = null; ONL.on = false; ONL.hub = false; ONL.server = false;
  for (const g of ONL.ghosts.values()) netGhostRemove(g); ONL.ghosts.clear(); ONL.players.clear(); worldRender(); worldBadge();
}
function onlinePref() { try { return localStorage.getItem('hollowmarch_online'); } catch (e) { return null; } }
function onlineAuto() { const pref = onlinePref(); if (pref === '0') return false; if (pref === '1') return true; return /github\.io$/.test(location.hostname) || (!!document.querySelector('link[rel="manifest"]') && !/^(localhost|127\.)/.test(location.hostname)); }

// ---- my state ----
function worldMe() { const p = G.player, an = netAnimOut(p.anim), W = p.equip.rh, S = p.equip.lh;
  return { n: p.name, c: p.cls, lv: p.level, zn: G.zone ? G.zone.id : '', dk: (p.difficulty || 0) + '.' + (p.torment || 0), x: r1(p.x), z: r1(p.z), r: Math.round(p.rot * 100) / 100, ...an, lf: Math.round(p.life), lm: Math.round(p.S.maxLife), d: p.dead ? 1 : 0, gr: (W ? W.base : '') + '|' + (S ? S.base : ''), pt: NET.host() && !NET.auto ? NET.code : '', zt: ONL.zt || 0 }; }

// ---- hub ----
function worldHubMsg(from, d) {
  if (d.t === 'me' && d.sv === 'world' && !(typeof SRV !== 'undefined' && SRV.mode === 'world')) { ONL.players.set(from, { id: from, sv: 'world', n: 'World', seen: Date.now() }); worldYield(); return; }
  if (d.t === 'me') { const P = ONL.players.get(from) || {}; const fresh = !ONL.players.has(from); const fx = d.fx; delete d.fx; Object.assign(P, d, { id: from, seen: Date.now() }); if (fx && fx.length) P.fx = (P.fx || []).concat(fx).slice(-120); delete P.t; P.n = String(P.n || 'Hero').slice(0, 16); ONL.players.set(from, P); if (fresh) { worldSys(`${P.n} is online.`); worldRender(); worldBadge(); } return; }
  if (d.t === 'chat') { const P = ONL.players.get(from); if (!P) return; const m = String(d.m || '').slice(0, 160); if (!m.trim()) return; const msg = { t: 'chat', i: from, f: P.n, m }; worldBroadcast(msg); worldChatIn(msg); return; }
  if (d.t === 'to') { const P = ONL.players.get(from); if (!P) return; if (d.i === ONL.myId) worldDirect(from, P.n, d.d); else ONL.tx.send(d.i, { t: 'from', i: from, n: P.n, d: d.d }); return; }
  if (d.t === 'bye') { worldDrop(from); return; }
}
// v88: the dedicated server takes over as the hub; players reconnect to it a few seconds later
function worldYield() { console.info('handing the world to the server'); onlineStop(true); ONL.wasServer = true; clearTimeout(ONL.retryT); ONL.retryT = setTimeout(() => { if (ONL.want && G.player && !inTitle) onlineStart(); }, 5000 + Math.random() * 3000); }
const srvOn = () => typeof SRV !== 'undefined' && SRV.on;
function worldDrop(id) { const P = ONL.players.get(id); if (!P) return; ONL.players.delete(id); const g = ONL.ghosts.get(id); if (g) { netGhostRemove(g); ONL.ghosts.delete(id); } if (ONL.trade && ONL.trade.peer === id) tradeCancel(`${P.n} went offline.`, true); worldSys(`${P.n} went offline.`); worldRender(); worldBadge(); }
function worldBroadcast(msg) { for (const id of ONL.players.keys()) ONL.tx.send(id, msg); }
function worldRoster() { const me = worldMe(); const list = srvOn() ? [] : [[ONL.myId, me.n, me.c, me.lv, me.zn, me.pt]]; for (const [id, P] of ONL.players) if (!P.sv) list.push([id, P.n, P.c, P.lv, P.zn, P.pt || '']); return list; }
function worldHubTick(dt) {
  const now = Date.now(); for (const [id, P] of ONL.players) if (now - P.seen > 15000) worldDrop(id);
  ONL.sendT -= dt; if (ONL.sendT > 0) return; ONL.sendT = 0.2; ONL.rosT -= 0.2;
  const me = { id: ONL.myId, ...worldMe(), fx: fxTake('w') }, all = srvOn() && SRV.mode === 'world' && !SRV.z ? [...ONL.players.values()] : [me, ...ONL.players.values()];
  const roster = ONL.rosT <= 0 ? worldRoster() : null; if (roster) ONL.rosT = 2;
  const au = worldKeepers(all);
  for (const [id, P] of ONL.players) { const pos = shareZ(P.zn) ? all.filter(o => o.id !== id && !o.sv && o.zn === P.zn && (isTownZ(o.zn) || (o.dk || '') === (P.dk || ''))).map(worldPos) : []; const ak = P.zn + '#' + (P.dk || ''); ONL.tx.send(id, { t: 'w', sv: srvOn() ? 1 : undefined, p: pos, pl: roster || undefined, au: au[ak] && au[ak] !== '-' ? au[ak] : '' }); }
  { const mk = me.zn + '#' + (me.dk || ''); netAuth(au[mk] && au[mk] !== '-' ? au[mk] : '', ONL.myId); }
  const _keep = [...ONL.players.values()].map(P => [P, P.fx]);
  worldApplyPos(ONL.players.size ? [...ONL.players.values()].filter(o => !o.sv && G.zone && o.zn === G.zone.id && shareZ(o.zn) && (isTownZ(o.zn) || (o.dk || '') === (me.dk || ''))).map(worldPos) : []);
  for (const [P] of _keep) P.fx = null;
  if (roster) { ONL.roster = roster; worldRender(); worldBadge(); }
}
// one keeper per map with monsters: the hero who arrived first (ties by id). Maps with a single hero need none.
function worldKeepers(all) { const by = {}; for (const o of all) { if (!o.zn || !shareZ(o.zn) || isTownZ(o.zn)) continue; const key = o.zn + '#' + (o.dk || ''); (by[key] = by[key] || []).push(o); }
  const au = {}; for (const zn in by) { const L = by[zn]; if (L.length < 2 || L.every(o => o.sv)) { au[zn] = '-'; continue; } L.sort((a, b) => (b.sv === 'keep') - (a.sv === 'keep') || (a.zt || 0) - (b.zt || 0) || (a.id < b.id ? -1 : 1)); au[zn] = L[0].id; } return au; }
function worldPos(o) { return { fx: o.fx && o.fx.length ? o.fx : undefined, i: o.id, n: o.n, c: o.c, lv: o.lv, x: o.x, z: o.z, r: o.r, a: o.a, k: o.k, sy: o.sy, sp: o.sp, lf: o.lf, lm: o.lm, d: o.d, gr: o.gr }; }

// ---- client ----
function worldClientMsg(d) {
  if (d.t === 'w') { if (!!d.sv !== !!ONL.server) { ONL.server = !!d.sv; worldRender(); } worldApplyPos(d.p || []); try { netAuth(d.au || '', ONL.myId); } catch (e) { console.warn('keeper', e); } if (d.pl) { const had = new Set((ONL.roster || []).map(r => r[0])); ONL.roster = d.pl; if (ONL.rosterSeen) for (const r of d.pl) if (!had.has(r[0]) && r[0] !== ONL.myId) worldSys(`${r[1]} is online.`); ONL.rosterSeen = true; worldRender(); worldBadge(); } return; }
  if (d.t === 'chat') { worldChatIn(d); return; }
  if (d.t === 'from') { worldDirect(d.i, d.n, d.d); return; }
}
function worldClientTick(dt) { ONL.sendT -= dt; if (ONL.sendT > 0) return; const town = G.zone && shareZ(G.zone.id); ONL.sendT = town ? 0.2 : 2; ONL.tx.send('hub', { t: 'me', ...worldMe(), fx: fxTake('w') }); }
function worldApplyPos(list) {
  const show = G.zone && shareZ(G.zone.id) && !inTitle; const ids = new Set(); const party = netPartyNames();
  if (show) for (const h of list) { if (party.has(h.n + '|' + h.c)) continue; ids.add(h.i); let g = ONL.ghosts.get(h.i); if (!g) { g = netGhostMake(h.i, h.n, h.c, h.lv, h.gr); g.x = h.x; g.z = h.z; ONL.ghosts.set(h.i, g); } if (h.gr !== g.gr) netGhostGear(g, h.gr); netGhostState(g, h); if (h.fx) fxReplay(h.fx); }
  for (const [i, g] of ONL.ghosts) if (!ids.has(i)) { netGhostRemove(g); ONL.ghosts.delete(i); }
}
function worldSend(to, d) { if (!ONL.on) return; if (ONL.hub) ONL.tx.send(to, { t: 'from', i: ONL.myId, n: G.player.name, d }); else ONL.tx.send('hub', { t: 'to', i: to, d }); }
function worldChatSend(m) { m = String(m || '').trim().slice(0, 160); if (!m || !ONL.on) return; if (ONL.hub) { const msg = { t: 'chat', i: ONL.myId, f: G.player.name, m }; worldBroadcast(msg); worldChatIn(msg); } else ONL.tx.send('hub', { t: 'chat', m }); }
function worldChatIn(msg) { ONL.chat.push({ f: msg.f, m: msg.m, me: msg.i === ONL.myId }); if (ONL.chat.length > ONL.MAXCHAT) ONL.chat.shift(); const el = $('#pWorld'); if (!el || el.hidden) { ONL.unread++; worldBadge(); if (msg.i !== ONL.myId) toast(`${msg.f}: ${msg.m}`, '#9fd4ee'); } worldChatRender(); }
function worldSys(m) { ONL.chat.push({ sys: true, m }); if (ONL.chat.length > ONL.MAXCHAT) ONL.chat.shift(); worldChatRender(); }

// ---- direct messages: trade and party invites ----
function worldDirect(from, name, d) {
  if (!d || !d.t) return;
  if (d.t === 'pinv') { worldAsk(`${name} invites you to their party.`, 'Join', () => { if (NET.on()) netStop(true); netJoin(d.code); }); return; }
  if (d.t === 'treq') { if (ONL.trade || NET.guest() && false) { worldSend(from, { t: 'tdec', why: 'busy' }); return; } worldAsk(`${name} wants to trade with you.`, 'Trade', () => { worldSend(from, { t: 'tacc' }); tradeOpen(from, name); }, () => worldSend(from, { t: 'tdec' })); return; }
  if (d.t === 'tacc') { if (ONL.pendingTrade === from) { ONL.pendingTrade = null; tradeOpen(from, name); } return; }
  if (d.t === 'tdec') { if (ONL.pendingTrade === from) { ONL.pendingTrade = null; toast(d.why === 'busy' ? `${name} is busy.` : `${name} declined the trade.`, '#d7a'); } return; }
  const T = ONL.trade; if (!T || T.peer !== from) return;
  if (d.t === 'toff') { T.their = (d.items || []).filter(it => it && BASES[it.base]).slice(0, 24); T.theirGold = Math.max(0, d.gold | 0); T.tv = d.v; T.okMe = false; T.okThem = false; tradeRender(); return; }
  if (d.t === 'tok') { if (d.mv === T.tv && d.tv === T.v) { T.okThem = true; tradeMaybeCommit(); tradeRender(); } return; }
  if (d.t === 'tx') { tradeCancel(`${name} cancelled the trade.`, true); return; }
}
function worldAsk(text, yes, onYes, onNo) {
  const d = document.createElement('div'); d.className = 'wask'; d.innerHTML = `<div>${esc(LANGX.tr(text))}</div><div class="wbtn"><button class="btn" data-y>${LANGX.tr(yes)}</button><button class="btn" data-n>${LANGX.tr('Decline')}</button></div>`;
  ['mousedown', 'touchstart', 'pointerdown'].forEach(t => d.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  document.body.appendChild(d); AudioSys.play('bell', 0.5); const kill = () => d.remove(); const to = setTimeout(() => { kill(); onNo && onNo(); }, 30000);
  d.querySelector('[data-y]').onclick = () => { clearTimeout(to); kill(); onYes(); }; d.querySelector('[data-n]').onclick = () => { clearTimeout(to); kill(); onNo && onNo(); };
}
function worldTradeAsk(id, name) {
  if (ONL.trade) { toast('Finish your current trade first.', '#d77'); return; } if (G.player.dead) return;
  ONL.pendingTrade = id; worldSend(id, { t: 'treq' }); toast(`Trade request sent to ${name}.`, '#c9a463');
}
function worldInvite(id, name) {
  if (NET.guest()) { toast('Only the party leader can invite.', '#d77'); return; }
  const go = () => { worldSend(id, { t: 'pinv', code: NET.code }); toast(`Party invite sent to ${name}.`, '#c9a463'); };
  if (!NET.host()) { netHost(); let n = 0; const iv = setInterval(() => { if (NET.host() && NET.status && /open|Share/.test(NET.status)) { clearInterval(iv); go(); } else if (++n > 40 || !NET.on()) clearInterval(iv); }, 250); } else go();
}

// ---- trading ----
function tradeOpen(peer, name) {
  if (ONL.trade) return; UI.closeAll(); ONL.trade = { peer, name, mine: new Set(), myGold: 0, their: [], theirGold: 0, v: 0, tv: -1, okMe: false, okThem: false };
  UI.open('inv'); const el = tradeEl(); el.hidden = false; UI.open_.trade = true; tradeSend(); tradeRender(); AudioSys.play('click');
}
function tradeEl() { let el = $('#pTrade'); if (!el) { el = document.createElement('div'); el.id = 'pTrade'; el.className = 'panel left'; el.hidden = true; ($('#pStash') && $('#pStash').parentNode || document.body).appendChild(el); ['mousedown', 'touchstart', 'pointerdown'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true })); } return el; }
function tradeMineList() { const T = ONL.trade, inv = G.player.inv.items.map(e => e.it); for (const it of [...T.mine]) if (!inv.includes(it)) T.mine.delete(it); return [...T.mine]; }
function tradeSend() { const T = ONL.trade; if (!T) return; T.v++; T.okMe = false; T.okThem = false; worldSend(T.peer, { t: 'toff', v: T.v, gold: T.myGold, items: tradeMineList().map(it => JSON.parse(JSON.stringify(it))) }); }
function tradeToggle(it) { const T = ONL.trade; if (!T) return; if (T.mine.has(it)) T.mine.delete(it); else { if (T.mine.size >= 12) { toast('You can offer up to 12 items at once.', '#d77'); return; } T.mine.add(it); } AudioSys.play('click'); tradeSend(); tradeRender(); UI.dirty = true; }
function tradeFits() { const T = ONL.trade, p = G.player, g = new Grid(p.inv.w, p.inv.h); for (const e of p.inv.items) if (!T.mine.has(e.it)) g.add(e.it, e.x, e.y); for (const it of T.their) if (!g.autoAdd(it)) return false; return true; }
function tradeAccept() { const T = ONL.trade; if (!T || T.okMe) return; if (T.myGold > G.player.gold) { toast('You do not have that much gold.', '#d77'); return; } if (!tradeFits()) { toast('Not enough room in your bag for their items.', '#d77'); return; }
  T.okMe = true; worldSend(T.peer, { t: 'tok', mv: T.v, tv: T.tv }); tradeMaybeCommit(); tradeRender(); }
function tradeMaybeCommit() {
  const T = ONL.trade; if (!T || !T.okMe || !T.okThem || T.done) return; T.done = true; const p = G.player;
  const mine = tradeMineList(); for (const it of mine) p.inv.remove(it); p.gold = Math.max(0, p.gold - T.myGold);
  let dropped = 0; for (const it0 of T.their) { const it = JSON.parse(JSON.stringify(it0)); it.id = uid(); if (!p.inv.autoAdd(it)) { spawnLoot(it, p.x, p.z, 0, 1); dropped++; } } p.gold += T.theirGold;
  recalc(p); saveGame(); try { typeof cloudPush === 'function' && cloudPush(true); } catch (e) { }
  AudioSys.play('gold'); AudioSys.play('quest', 0.5); toast(`Trade with ${T.name} complete. Your game is saved.`, '#8fd18f'); if (dropped) toast('Some items did not fit and lie at your feet.', '#d7a');
  ONL.trade = null; UI.open_.trade = false; tradeEl().hidden = true; UI.dirty = true; UI.refreshOpen();
}
function tradeCancel(why, remote) { const T = ONL.trade; if (!T) return; if (!remote) worldSend(T.peer, { t: 'tx' }); ONL.trade = null; UI.open_.trade = false; const el = $('#pTrade'); if (el) el.hidden = true; UI.dirty = true; if (why) toast(LANGX.tr(why), '#d7a'); }
function tradeRender() {
  const T = ONL.trade, el = tradeEl(); if (!T) { el.hidden = true; return; }
  const mine = tradeMineList(), gm = new Grid(6, 4), gt = new Grid(6, 4); for (const it of mine) gm.autoAdd(it) || (gm.h++, gm.autoAdd(it)); for (const it of T.their) gt.autoAdd(it) || (gt.h++, gt.autoAdd(it));
  el.innerHTML = `<button class="x" data-close>×</button><h2>${LANGX.tr('Trade with')} ${esc(T.name)}</h2>
   <div class="tcols"><div><div class="tl">${esc(T.name)}</div>${UI.gridHTML(gt, 'ttheir')}<div class="tg">${LANGX.tr('Gold')}: <b>${T.theirGold.toLocaleString()}</b></div><div class="tst ${T.okThem ? 'ok' : ''}">${LANGX.tr(T.okThem ? 'Accepted' : 'Not accepted yet')}</div></div>
   <div><div class="tl">${LANGX.tr('Your offer')}</div>${UI.gridHTML(gm, 'tmine')}<div class="tg">${LANGX.tr('Gold')}: <input id="tGold" type="number" min="0" max="${G.player.gold}" value="${T.myGold}"></div><div class="tst ${T.okMe ? 'ok' : ''}">${LANGX.tr(T.okMe ? 'Accepted' : 'Not accepted yet')}</div></div></div>
   <div class="ttip" id="tTip">${LANGX.tr('Tap items in your bag to offer them. Tap an item here to see it.')}</div>
   <div class="tbtns"><button class="btn" id="bTAcc" ${T.okMe ? 'disabled' : ''}>${LANGX.tr('Accept')}</button><button class="btn" id="bTCan">${LANGX.tr('Cancel')}</button></div>`;
  el.querySelector('[data-close]').onclick = () => tradeCancel('Trade cancelled.');
  $('#bTAcc').onclick = () => tradeAccept(); $('#bTCan').onclick = () => tradeCancel('Trade cancelled.');
  const gi = $('#tGold'); gi.addEventListener('keydown', e => e.stopPropagation()); gi.onchange = () => { const v = clamp(Math.floor(+gi.value || 0), 0, G.player.gold); if (v !== T.myGold) { T.myGold = v; tradeSend(); tradeRender(); } };
  const tipOf = (g, kind) => el.querySelectorAll(`[data-grid="${kind}"] .it`).forEach(d => { const e = g.items[+d.dataset.i]; if (!e) return; const show = () => { $('#tTip').innerHTML = itemTipHTML(e.it); };
    d.addEventListener('mouseenter', show); d.addEventListener('click', () => { show(); if (kind === 'tmine') tradeToggle(e.it); }); });
  tipOf(gt, 'ttheir'); tipOf(gm, 'tmine');
  try { fitPanel(el); } catch (e) { }
}
// in the bag, a tap offers or takes back an item while a trade is open
UI.bindGrid = wrap(UI.bindGrid, function (orig, root, grid, kind) { const r = orig.call(this, root, grid, kind);
  if (kind === 'inv') { const g = root.querySelector('[data-grid="inv"]'); if (g) g.addEventListener('mousedown', e => { if (!ONL.trade || G.held) return; const it = e.target.closest('.it'); if (!it) return; e.stopImmediatePropagation(); e.preventDefault(); const en = grid.items[+it.dataset.i]; if (en) tradeToggle(en.it); }, true); }
  return r; });
UI.renderInv = wrap(UI.renderInv, function (orig, ...a) { const r = orig.apply(this, a); const T = ONL.trade; if (T) { const el = $('#pInv'); el.querySelectorAll('[data-grid="inv"] .it').forEach(d => { const e = G.player.inv.items[+d.dataset.i]; if (e && T.mine.has(e.it)) d.classList.add('offered'); }); } return r; });
UI.close = wrap(UI.close, function (orig, k) { if (k === 'inv' && ONL.trade) { /* keep the bag while trading */ } return orig.call(this, k); });
UI.closeAll = wrap(UI.closeAll, function (orig, ...a) { if (ONL.trade && !ONL.trade.done) tradeCancel('Trade cancelled.'); return orig.apply(this, a); });

// ---- the online window ----
function worldRender() {
  const el = $('#pWorld'); if (!el || el.hidden) return; ONL.unread = 0; worldBadge();
  const rows = (ONL.roster || []).filter(r => r[0] !== ONL.myId).map(([id, n, c, lv, zn, pt]) => `<div class="wrow"><div><b>${esc(n)}</b> <span>${esc(CLASSES[c] ? CLASSES[c].name : '')} · ${lv} · ${esc(ZONES[zn] ? ZONES[zn].name : '')}${pt ? ' · ' + LANGX.tr('in a party') : ''}</span></div><div class="wact"><button class="btn" data-tr="${esc(id)}" data-n="${esc(n)}">${LANGX.tr('Trade')}</button></div></div>`);
  el.innerHTML = `<button class="x" data-close>×</button><h2>${LANGX.tr('Online')}</h2>
   <div class="wstat">${ONL.on ? `${LANGX.tr('Players online')}: <b>${(ONL.roster || []).length || 1}</b>${ONL.server ? ` · <span style="color:#8fd18f">${LANGX.tr('Server online')}</span>` : ''}` : LANGX.tr(ONL.want ? 'Connecting…' : 'You are offline.')}</div>
   ${ONL.on ? `<div class="wlist">${rows.join('') || `<div class="wempty">${LANGX.tr('No one else is online right now.')}</div>`}</div>
   <div class="wchat" id="wChat"></div><div class="win"><input id="wMsg" maxlength="160" placeholder="${LANGX.tr('Say something…')}" autocomplete="off"><button class="btn" id="bWSend">${LANGX.tr('Send')}</button></div>` : ''}
   <div class="wbtns"><button class="btn" id="bWOn">${LANGX.tr(ONL.want ? 'Go offline' : 'Go online')}</button></div>
   <div class="whint">${LANGX.tr('Everyone keeps their own hero and save. Heroes on the same map see each other and fight the same monsters. Trades save both games right away.')}</div>`;
  el.querySelector('[data-close]').onclick = () => { el.hidden = true; };
  $('#bWOn').onclick = () => { AudioSys.play('click'); if (ONL.want) { onlineStop(); try { localStorage.setItem('hollowmarch_online', '0'); } catch (e) { } } else { try { localStorage.setItem('hollowmarch_online', '1'); } catch (e) { } onlineStart(); } worldRender(); };
  el.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { el.hidden = true; worldTradeAsk(b.dataset.tr, b.dataset.n); });
  el.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => worldInvite(b.dataset.inv, b.dataset.n));
  const mi = $('#wMsg'); if (mi) { mi.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { worldChatSend(mi.value); mi.value = ''; } }); $('#bWSend').onclick = () => { worldChatSend(mi.value); mi.value = ''; mi.focus(); }; }
  worldChatRender();
}
function worldChatRender() { const c = $('#wChat'); if (!c) return; c.innerHTML = ONL.chat.map(m => m.sys ? `<div class="sys">${esc(LANGX.tr(m.m))}</div>` : `<div><b class="${m.me ? 'me' : ''}">${esc(m.f)}:</b> ${esc(m.m)}</div>`).join(''); c.scrollTop = c.scrollHeight; }
function worldOpen() { let el = $('#pWorld'); if (!el) { el = document.createElement('div'); el.id = 'pWorld'; el.className = 'party-modal'; document.body.appendChild(el); ['mousedown', 'touchstart', 'pointerdown', 'click', 'keydown'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: true })); } const pp = $('#pParty'); if (pp) pp.hidden = true; el.hidden = false; worldRender(); }
function worldBadge() { const b = $('#bWorld'); if (!b) return; const n = ONL.on ? Math.max(1, (ONL.roster || []).length || 1) : 0; let s = b.querySelector('.wbadge'); if (!s) { s = document.createElement('span'); s.className = 'wbadge'; b.appendChild(s); } s.textContent = ONL.unread ? '!' : n > 1 ? n : ''; s.hidden = !s.textContent; b.classList.toggle('won', ONL.on); }

// ---- hooks ----
simStep = wrap(simStep, function (orig, dt) { orig(dt); if (!ONL.on || !ONL.tx || !G.zone) return; try { if (ONL.hub) worldHubTick(dt); else worldClientTick(dt); } catch (e) { console.warn('online tick', e); } for (const g of ONL.ghosts.values()) netGhostTick(g, dt); });
changeZone = wrap(changeZone, function (orig, ...a) { const r = orig(...a); ONL.zt = Date.now(); for (const g of ONL.ghosts.values()) netGhostRemove(g); ONL.ghosts.clear(); if (ONL.trade && G.zone && !isTownZ(G.zone.id)) tradeCancel('Trades happen in town.'); ONL.sendT = 0; return r; });
beginGame = wrap(beginGame, function (orig, ...a) { const r = orig(...a); if (onlineAuto()) setTimeout(() => { if (G.player && !inTitle) onlineStart(); }, 800); return r; });
showTitle = wrap(showTitle, function (orig, ...a) { onlineStop(); return orig(...a); });
{ const tb = $('#topbar'), mb = $('#bParty') || $('#bMap'); if (tb && !$('#bWorld')) { const b = document.createElement('button'); b.id = 'bWorld'; b.className = mb ? mb.className : 'tb'; b.textContent = 'Online'; b.title = 'Online players, chat and trading'; b.onclick = e => { e.stopPropagation(); AudioSys.play('click'); worldOpen(); }; if (mb) mb.before(b); else tb.appendChild(b); } }
try { UI_ICONS['globe'] = UI_ICONS['globe'] || '<path fill="currentColor" d="M256 32C132.3 32 32 132.3 32 256s100.3 224 224 224 224-100.3 224-224S379.7 32 256 32zm0 32c19 0 44 30 59 96H197c15-66 40-96 59-96zm-48 7c-14 23-26 54-33 89H98c25-42 64-74 110-89zm96 0c46 15 85 47 110 89h-77c-7-35-19-66-33-89zM86 192h83c-2 21-3 42-3 64s1 43 3 64H86c-9-20-14-42-14-64s5-44 14-64zm115 0h110c2 20 3 41 3 64s-1 44-3 64H201c-2-20-3-41-3-64s1-44 3-64zm142 0h83c9 20 14 42 14 64s-5 44-14 64h-83c2-21 3-42 3-64s-1-43-3-64zM98 352h77c7 35 19 66 33 89-46-15-85-47-110-89zm99 0h118c-15 66-40 96-59 96s-44-30-59-96zm140 0h77c-25 42-64 74-110 89 14-23 26-54 33-89z"/>';
  const st = document.createElement('style'); st.textContent = `#bWorld::before{-webkit-mask-image:${iconMask('globe')};mask-image:${iconMask('globe')}}
#bWorld{position:relative}#bWorld .wbadge{position:absolute;top:-4px;right:-4px;min-width:16px;height:16px;border-radius:8px;background:#c0302a;color:#fff;font:bold 11px sans-serif;line-height:16px;text-align:center;padding:0 3px}#bWorld.won::after{content:'';position:absolute;left:4px;top:4px;width:7px;height:7px;border-radius:50%;background:#5fd35f;box-shadow:0 0 4px #5fd35f}
#pWorld .wstat{text-align:center;margin-bottom:6px;color:#cdbf9f}#pWorld .wlist{display:flex;flex-direction:column;gap:4px;max-height:150px;overflow:auto}
#pWorld .wrow{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 8px;background:#ffffff08;border:1px solid #3a2e1e;border-radius:4px}#pWorld .wrow span{color:#a8987a;font-size:12px}
#pWorld .wact{display:flex;gap:4px}#pWorld .wact .btn{min-height:36px;padding:0 10px;font-size:13px}#pWorld .wempty{text-align:center;color:#8f8268;font-size:13px;padding:6px}
#pWorld .wchat{margin-top:8px;height:120px;overflow:auto;background:#0a0806;border:1px solid #3a2e1e;border-radius:4px;padding:6px;font-size:13px;line-height:1.35}#pWorld .wchat b{color:#9fd4ee}#pWorld .wchat b.me{color:#ffd780}#pWorld .wchat .sys{color:#8f8268;font-style:italic}
#pWorld .win{display:flex;gap:6px;margin-top:6px}#pWorld .win input{flex:1;min-width:0;font:15px Grenze,Georgia,serif;background:#0a0806;color:#e8dcc0;border:1px solid #6a5434;border-radius:4px;padding:6px}#pWorld .win .btn{min-height:40px;padding:0 12px}
#pWorld .wbtns{display:flex;justify-content:center;margin-top:8px}#pWorld .whint{font-size:12px;color:#8f8268;margin-top:8px;text-align:center}
.wask{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:95;background:linear-gradient(#22190f,#120d08);border:1px solid #c9a463;border-radius:6px;padding:10px 14px;color:#e8dcc0;font:15px Grenze,Georgia,serif;box-shadow:0 6px 30px #000c;text-align:center;max-width:calc(100vw - 32px)}
.wask .wbtn{display:flex;gap:8px;justify-content:center;margin-top:8px}.wask .btn{min-height:42px;padding:0 16px}
@media (max-height:440px){#pWorld .wchat{height:78px}#pWorld .wlist{max-height:96px}}#pTrade.panel{width:388px}#pTrade .tcols{display:grid;grid-template-columns:1fr 1fr;gap:10px}#pTrade .tl{color:#c9a463;font-size:13px;margin-bottom:4px}#pTrade .tg{margin-top:6px;font-size:13px}#pTrade .tg input{width:90px;background:#0a0806;color:#ffd780;border:1px solid #6a5434;border-radius:3px;padding:3px}
#pTrade .tst{font-size:12px;color:#a8987a;margin-top:4px}#pTrade .tst.ok{color:#6fe36f}#pTrade .ttip{margin-top:8px;font-size:12px;color:#a8987a;min-height:40px;max-height:160px;overflow:auto;background:#0a0806;border:1px solid #3a2e1e;border-radius:4px;padding:6px}
#pTrade .tbtns{display:flex;gap:8px;justify-content:center;margin-top:8px}#pTrade .tbtns .btn{min-height:44px;padding:0 18px}#pTrade .grid{max-width:100%}
.it.offered{outline:2px solid #5fd35f;outline-offset:-2px;box-shadow:inset 0 0 12px rgba(95,211,95,.6)!important}`; document.head.appendChild(st); } catch (e) { }
try { if (typeof PANEL_L !== 'undefined' && !PANEL_L.includes('trade')) PANEL_L.push('trade'); } catch (e) { }
UI.panelEl = wrap(UI.panelEl, function (orig, k) { if (k === 'trade') return tradeEl(); return orig.call(this, k); });
UI.render = wrap(UI.render, function (orig, k) { if (k === 'trade') return tradeRender(); return orig.call(this, k); });
try { for (const [a, b] of [['Online', 'Online'], ['Here with you', 'Aici cu tine'], ['Online, everyone on the same map already plays together.', 'Online, toți cei de pe aceeași hartă joacă deja împreună.'], ['Players online', 'Jucători online'], ['Connecting…', 'Mă conectez…'], ['You are offline.', 'Ești offline.'], ['No one else is online right now.', 'Nu mai e nimeni online acum.'], ['Say something…', 'Scrie ceva…'], ['Send', 'Trimite'], ['Go offline', 'Ieși offline'], ['Go online', 'Intră online'],
  ['Everyone keeps their own hero and save. Heroes on the same map see each other and fight the same monsters. Trades save both games right away.', 'Fiecare își păstrează eroul și salvarea. Eroii de pe aceeași hartă se văd și luptă cu aceiași monștri. După un trade, ambele jocuri se salvează imediat.'],
  ['Trade', 'Trade'], ['Invite', 'Invită'], ['in a party', 'în echipă'], ['Decline', 'Refuz'], ['Join', 'Intră'], ['Trade with', 'Trade cu'], ['Your offer', 'Oferta ta'], ['Gold', 'Aur'], ['Accepted', 'Acceptat'], ['Not accepted yet', 'Încă neacceptat'], ['Accept', 'Accept'], ['Cancel', 'Anulează'],
  ['Tap items in your bag to offer them. Tap an item here to see it.', 'Atinge itemele din rucsac ca să le oferi. Atinge un item de aici ca să-l vezi.'], ['Trade cancelled.', 'Trade anulat.'], ['Connection lost.', 'Conexiunea s-a pierdut.'], ['Trades happen in town.', 'Trade-urile se fac în oraș.'],
  ['Finish your current trade first.', 'Termină mai întâi trade-ul de acum.'], ['You can offer up to 12 items at once.', 'Poți oferi cel mult 12 iteme odată.'], ['You do not have that much gold.', 'Nu ai atâta aur.'], ['Not enough room in your bag for their items.', 'Nu ai loc în rucsac pentru itemele lui.'], ['Only the party leader can invite.', 'Doar liderul echipei poate invita.'], ['Some items did not fit and lie at your feet.', 'Unele iteme n-au încăput și sunt pe jos lângă tine.']]) LANGX.map.set(a, b);
  RO_PAT.unshift([/^(.+) is online\.$/, '$1 e online.'], [/^(.+) went offline\.$/, '$1 a ieșit offline.'], [/^(.+) wants to trade with you\.$/, '$1 vrea să facă trade cu tine.'], [/^(.+) invites you to their party\.$/, '$1 te invită în echipa lui.'], [/^Trade request sent to (.+)\.$/, 'Cerere de trade trimisă către $1.'], [/^Party invite sent to (.+)\.$/, 'Invitație trimisă către $1.'],
    [/^(.+) declined the trade\.$/, '$1 a refuzat trade-ul.'], [/^(.+) is busy\.$/, '$1 e ocupat.'], [/^(.+) cancelled the trade\.$/, '$1 a anulat trade-ul.'], [/^Trade with (.+) complete\. Your game is saved\.$/, 'Trade-ul cu $1 s-a încheiat. Jocul tău e salvat.']); } catch (e) { }
window.__ONL = { ONL, onlineStart, onlineStop, worldOpen, worldTradeAsk, tradeToggle, tradeAccept, worldChatSend, worldInvite };
