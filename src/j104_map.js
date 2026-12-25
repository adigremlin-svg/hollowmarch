// ===================== v128: the map shows the other heroes and the monsters; Map cycles minimap -> full map -> off =====================
// Map button / Tab / touch Map: 1st press = minimap in the top right corner, 2nd = the full map under the hero, 3rd = off.
// Every caller toggles with `G.mapOn = !G.mapOn`, so mapOn becomes a property over MAP2.mode (0 off, 1 mini, 2 full).
const MAP2 = { mode: 0, cv: null, c: null, t: 0, ro: () => (typeof ro === 'function' && ro()) };
Object.defineProperty(G, 'mapOn', { configurable: true, get: () => MAP2.mode > 0,
  set: v => { if (v) { if (!MAP2.mode) MAP2.mode = 1; } else MAP2.mode = MAP2.mode === 1 ? 2 : 0; } });
{ const st = document.createElement('style');
  st.textContent = `#minimap{position:absolute;right:calc(12px + env(safe-area-inset-right,0px));z-index:6;border-radius:50%;border:2px solid rgba(201,164,99,.85);box-shadow:0 0 0 1px #000,0 4px 14px rgba(0,0,0,.6);background:rgba(8,6,4,.62);touch-action:none;cursor:pointer}
#minimap[hidden]{display:none}body.winopen #minimap{visibility:hidden;pointer-events:none}`;
  document.head.appendChild(st);
  const cv = document.createElement('canvas'); cv.id = 'minimap'; cv.hidden = true; cv.title = 'Map';
  (document.getElementById('app') || document.body).appendChild(cv); MAP2.cv = cv; MAP2.c = cv.getContext('2d');
  // a tap on the minimap opens the full map
  const open = e => { e.preventDefault(); e.stopPropagation(); MAP2.mode = 2; try { AudioSys.play('click'); } catch (er) { } };
  cv.addEventListener('pointerdown', open); cv.addEventListener('touchstart', open, { passive: false });
}
function map2Heroes() { // other heroes on this map: [x, z, name, party?, dead?]
  const out = [], seen = new Set(), add = (g, party) => { if (!g || seen.has(g) || g.x == null) return; seen.add(g); if (g.mesh && g.mesh.parent == null) return; out.push([g.x, g.z, g.name || '?', party, !!g.d]); };
  try { if (typeof NET !== 'undefined' && NET.on()) { if (NET.host()) for (const P of NET.peers.values()) { if (!P.st || P.st.zk === undefined || P.st.zk === NET.zk) add(P.g, true); } else for (const g of NET.ghosts.values()) add(g, true); } } catch (e) { }
  try { if (typeof ONL !== 'undefined') for (const g of ONL.ghosts.values()) add(g, false); } catch (e) { }
  return out;
}
function map2Others() { // online heroes somewhere else: [name, zone name]
  try { if (typeof ONL === 'undefined' || !ONL.on) return []; const here = new Set(map2Heroes().map(h => h[2]));
    return (ONL.roster || []).filter(r => r[0] !== ONL.myId && !here.has(r[1])).map(r => [r[1], ZONES[r[4]] ? ZONES[r[4]].name : '', r[3]]); } catch (e) { return []; }
}
// draws the map of the current zone around the hero. o: { S tile size, cx, cy screen centre, R tile radius or 0 for all, mini }
function map2Draw(c, o) {
  const z = G.zone, p = G.player, S = o.S, W = z.W, H = z.H; c.save(); c.translate(o.cx, o.cy); c.scale(1, 0.5); c.rotate(Math.PI / 4); c.translate(-p.x / T * S, -p.z / T * S);
  const px = wt(p.x), pz = wt(p.z), R = o.R || 1e9, x0 = Math.max(0, px - R), x1 = Math.min(W - 1, px + R), y0 = Math.max(0, pz - R), y1 = Math.min(H - 1, pz + R);
  c.strokeStyle = o.mini ? 'rgba(215,195,145,.8)' : 'rgba(200,180,130,.75)'; c.lineWidth = o.mini ? 1.4 : 2; c.beginPath();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (!z.explored[i] || z.grid[i] !== 1) continue; const X = x * S, Y = y * S;
    if (!isWalk(z, x, y - 1)) { c.moveTo(X, Y); c.lineTo(X + S, Y); } if (!isWalk(z, x, y + 1)) { c.moveTo(X, Y + S); c.lineTo(X + S, Y + S); } if (!isWalk(z, x - 1, y)) { c.moveTo(X, Y); c.lineTo(X, Y + S); } if (!isWalk(z, x + 1, y)) { c.moveTo(X + S, Y); c.lineTo(X + S, Y + S); } }
  c.stroke(); if (z._lava) { c.fillStyle = 'rgba(255,90,20,.5)'; for (const i of z._lava) if (z.explored[i]) c.fillRect((i % W) * S, ((i / W) | 0) * S, S, S); }
  const k = o.mini ? 0.72 : 1, dot = (X, Y, col, r, sq, ring) => { c.fillStyle = col; c.beginPath(); if (sq) c.rect(X - r, Y - r, r * 2, r * 2); else c.arc(X, Y, r, 0, TAU); c.fill(); if (ring) { c.strokeStyle = ring; c.lineWidth = 1.2; c.stroke(); } };
  const mark = (wx, wz, col, r, sq, any) => { const tx = wt(wx), tz = wt(wz); if (!any && !z.explored[tz * W + tx]) return; dot(wx / T * S, wz / T * S, col, r * k, sq); };
  for (const ob of z.objects) { const col = { waypoint: '#5a9aff', exit: '#f0d060', chest: '#c9a463', shrine: '#b08aff', portal: '#4aa0ff', stash: '#c9a463' }[ob.k]; if (col && !(ob.k === 'chest' && ob.used)) mark(ob.x, ob.z, ob.k === 'shrine' && ob.used ? '#5a5650' : col, ob.k === 'chest' ? 3 : 6, ob.k !== 'portal'); }
  for (const n of z.npcs) mark(n.x, n.z, '#7ed17e', 4);
  // monsters: all living ones, also outside explored ground (Adrian wants to see where they are)
  const far = (o.R || 0) * T * 1.5;
  for (const m of z.monsters) { if (m.dead || m.hidden) continue; if (far && Math.abs(m.x - p.x) + Math.abs(m.z - p.z) > far) continue;
    const ally = m.thrall || m.team === 'p'; const X = m.x / T * S, Y = m.z / T * S;
    if (ally) dot(X, Y, '#9be39d', 2.6 * k);
    else if (m.boss) dot(X, Y, '#ff2a2a', 7.5 * k, false, '#ffd0a0');
    else if (m.unique) dot(X, Y, '#e8b440', 4.2 * k, false, '#000');
    else if (m.champ) dot(X, Y, '#5aa0ff', 3.8 * k, false, '#000');
    else dot(X, Y, '#e04040', 2.6 * k); }
  for (const s of G.summons) if (!s.dead) mark(s.x, s.z, '#9be39d', 3, false, true);
  if (G.pet && !G.pet.dead && G.pet.x != null) mark(G.pet.x, G.pet.z, '#9be39d', 3, false, true);
  // other heroes, with their names on the full map
  const heroes = map2Heroes(), labels = [];
  for (const [hx, hz, name, party, dead] of heroes) { const X = hx / T * S, Y = hz / T * S; dot(X, Y, dead ? '#777' : party ? '#38d8ff' : '#7da6ff', 5.5 * k, false, '#fff'); if (!o.mini) labels.push([c.getTransform().transformPoint(new DOMPoint(X, Y)), name, party]); }
  // you: a dot with an arrow showing where you face
  { const X = p.x / T * S, Y = p.z / T * S, a = p.rot || 0, d = 9 * k; c.fillStyle = '#ffe9a0'; c.beginPath(); c.moveTo(X + Math.sin(a) * d * 1.6, Y + Math.cos(a) * d * 1.6); c.lineTo(X + Math.sin(a + 2.5) * d, Y + Math.cos(a + 2.5) * d); c.lineTo(X + Math.sin(a - 2.5) * d, Y + Math.cos(a - 2.5) * d); c.closePath(); c.fill();
    dot(X, Y, '#ff4040', 5 * k, false, '#fff'); }
  c.restore();
  if (labels.length) { c.font = '600 13px Cinzel, serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.85)';
    for (const [pt, name, party] of labels) { c.fillStyle = party ? '#9eeaff' : '#c5d6ff'; c.strokeText(name, pt.x, pt.y - 10); c.fillText(name, pt.x, pt.y - 10); } }
  return heroes.length;
}
// full map (under the hero), now with monsters, heroes, a legend and the online heroes on other maps
UI.drawMap = function () {
  if (MAP2.mode !== 2) { if (!this.am.hidden) this.am.hidden = true; return; }
  const c = this.amc, z = G.zone, cv = this.am; if (cv.hidden) cv.hidden = false;
  if (cv.width !== VW() || cv.height !== VH()) { cv.width = VW(); cv.height = VH(); }
  c.clearRect(0, 0, cv.width, cv.height); map2Draw(c, { S: 7, cx: cv.width / 2, cy: cv.height / 2 - 40 });
  const RO = MAP2.ro(), right = cv.width - 20; let y = 80;
  c.fillStyle = 'rgba(230,220,198,.85)'; c.font = '600 15px Cinzel, serif'; c.textAlign = 'right'; c.fillText(ZONES[z.id].name + ' · ' + ZONES[z.id].sub, right, y); y += 22;
  const others = map2Others();
  if (others.length) { c.font = '600 12px Cinzel, serif'; c.fillStyle = '#9fb6d8'; c.fillText(RO ? 'Online pe alte hărți:' : 'Online on other maps:', right, y); y += 17; c.font = "14px 'Alegreya Sans', sans-serif";
    for (const [n, zn, lv] of others.slice(0, 8)) { c.fillStyle = '#c5d6ff'; c.fillText(`${n} (${lv}) · ${zn}`, right, y); y += 16; } if (others.length > 8) { c.fillText('+' + (others.length - 8), right, y); } }
  // legend, bottom left above the life globe
  const L = [['#ff4040', RO ? 'Tu' : 'You'], ['#38d8ff', RO ? 'Grup' : 'Party'], ['#7da6ff', RO ? 'Jucători online' : 'Online heroes'], ['#e04040', RO ? 'Monștri' : 'Monsters'], ['#5aa0ff', RO ? 'Campioni' : 'Champions'], ['#e8b440', RO ? 'Unici' : 'Uniques'], ['#ff2a2a', 'Boss']];
  c.textAlign = 'left'; c.font = "14px 'Alegreya Sans', sans-serif"; let lx = 18, ly = Math.max(110, cv.height - 150 - L.length * 16);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(lx - 8, ly - 14, 128, L.length * 16 + 8);
  for (const [col, t] of L) { c.fillStyle = col; c.beginPath(); c.arc(lx, ly - 4, 4, 0, TAU); c.fill(); c.fillStyle = 'rgba(235,225,205,.9)'; c.fillText(t, lx + 10, ly); ly += 16; }
};
// minimap in the top right corner, under the buttons
// v130: the minimap picks a size and a place where it covers no button (short phones: the skill buttons reach up high)
const MAP2_SEL = 'button, .tbtn, .tb, #belt, #tpad > *, #partyHud, #bufbar, .globe, #orbL, #orbR';
// screen rect -> game (#app) rect; on a portrait phone #app is turned 90 degrees (html.rot)
function map2R(r) { if (!ROT) return r; const w = innerWidth; return { left: r.top, right: r.bottom, top: w - r.right, bottom: w - r.left, width: r.height, height: r.width }; }
function map2Obstacles() { const out = [];
  for (const el of document.querySelectorAll(MAP2_SEL)) { if (el === MAP2.cv || el.closest('#title') || el.closest('#minimap')) continue; const r = map2R(el.getBoundingClientRect()); if (r.width < 4 || r.height < 4) continue;
    if (r.right < 0 || r.bottom < 0 || r.left > VW() || r.top > VH()) continue; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    if (el.closest('.panel,.win,#menu,#death') && !el.closest('#hud')) continue; out.push(r); }
  return out; }
function map2Place() {
  const tb = map2R($('#topbar').getBoundingClientRect()), W = VW(), H = VH(), obs = map2Obstacles(), max = Math.round(Math.max(110, Math.min(190, Math.min(W, H) * 0.36)));
  const free = (l, t, s) => l >= 4 && t >= 4 && l + s <= W - 4 && t + s <= H - 4 && !obs.some(r => l < r.right + 6 && l + s > r.left - 6 && t < r.bottom + 6 && t + s > r.top - 6);
  const A = s => [0, tb.bottom + 8, s, tb.right - s], B = s => [0, tb.top, s, tb.left - 8 - s];
  const tries = []; for (let s = max; s >= 120; s -= 6) tries.push(A(s)); for (let s = Math.min(max, 150); s >= 96; s -= 6) tries.push(B(s)); for (let s = 114; s >= 84; s -= 6) tries.push(A(s)); for (let s = 90; s >= 72; s -= 6) tries.push(B(s));
  for (const [, t, s, l] of tries) if (free(l, t, s)) return { l: Math.round(l), t: Math.round(t), s };
  return { l: Math.round(tb.left - 8 - 72), t: Math.round(tb.top), s: 72 }; }
function map2Mini() {
  const cv = MAP2.cv, show = MAP2.mode === 1 && !inTitle && G.player && G.zone && !$('#topbar').hidden;
  if (!show) { if (!cv.hidden) cv.hidden = true; MAP2.pl = null; return; }
  if (cv.hidden) cv.hidden = false;
  const now = performance.now(); if (!MAP2.pl || now - MAP2.plT > 500) { MAP2.plT = now; MAP2.pl = map2Place(); }
  const P = MAP2.pl, size = P.s, dpr = Math.min(2, window.devicePixelRatio || 1);
  const top = P.t + 'px', left = P.l + 'px'; if (cv.style.top !== top) cv.style.top = top; if (cv.style.left !== left) { cv.style.left = left; cv.style.right = 'auto'; }
  if (cv.width !== size * dpr) { cv.width = cv.height = size * dpr; cv.style.width = cv.style.height = size + 'px'; }
  const c = MAP2.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.save(); c.scale(dpr, dpr);
  c.beginPath(); c.arc(size / 2, size / 2, size / 2, 0, TAU); c.clip();
  map2Draw(c, { S: size < 110 ? 4 : 5, cx: size / 2, cy: size / 2, R: Math.ceil(size / 4 / 1.2), mini: true });
  c.restore();
}
UI.update = wrap(UI.update, function (orig, ...a) { const r = orig.apply(this, a); try { MAP2.t -= 1; if (MAP2.mode === 1) { if (MAP2.t <= 0) { MAP2.t = 4; map2Mini(); } } else if (!MAP2.cv.hidden) MAP2.cv.hidden = true; } catch (e) { console.warn('minimap', e); } return r; });
// title screen / death: no minimap
setInterval(() => { try { if (MAP2.cv && !MAP2.cv.hidden && (inTitle || $('#topbar').hidden)) MAP2.cv.hidden = true; } catch (e) { } }, 250);
window.__MAP2 = MAP2; MAP2.ONL = typeof ONL !== "undefined" ? ONL : null; // test hook
