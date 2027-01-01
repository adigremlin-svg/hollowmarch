// ===================== v141: every small picture of the interface, carved and rendered in Blender =====================
// Skill pictures, shrine and buff signs, the daily gifts, the slot shapes in the bag, the buttons of the top bar, the
// frames over the monsters, the ring round the small map, the signs on the map and the light of every spell.
// The outlines of most signs are still the game-icons.net glyphs (CC BY 3.0, credited in Help); the relief is ours.
const SIG = {
  R: GOTHIC_DATA.relief || {}, M: {}, tints: {},
  has(k) { return !!this.R[k]; },
  // a silver relief turned into any colour, as one self-contained picture
  tint(k, col, bg, pad = 0) {
    const id = k + col + (bg || '') + pad; if (this.tints[id]) return this.tints[id]; const c = new THREE.Color(col); c.convertLinearToSRGB(); const m = Math.max(c.r, c.g, c.b, 0.01), q = v => (0.12 + 1.02 * v / Math.max(m, 0.75)).toFixed(3);
    return this.tints[id] = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128"><filter id="t" color-interpolation-filters="sRGB"><feColorMatrix values="${q(c.r)} 0 0 0 0 0 ${q(c.g)} 0 0 0 0 0 ${q(c.b)} 0 0 0 0 0 1 0"/></filter>${bg || ''}<image href="${this.R[k]}" x="${pad}" y="${pad}" width="${64 - 2 * pad}" height="${64 - 2 * pad}" filter="url(#t)"/></svg>`);
  },
};
window.__SIG = SIG;

// ---- skills, slots, shrines, buffs, daily gifts ----
skillIconURL = wrap(skillIconURL, function (orig, id) { return SIG.R['s_' + id] || orig(id); });
slotPlaceholderURL = wrap(slotPlaceholderURL, function (orig, slot) { return SIG.R['p_' + SLOT_PH[slot]] || orig(slot); });
dayIcon = wrap(dayIcon, function (orig, k, col) { return SIG.has('d_' + k) ? SIG.tint('d_' + k, col) : orig(k, col); });
giURL = wrap(giURL, function (orig, k, col, bg) { return SIG.has('g_' + k) ? SIG.tint('g_' + k, col, bg ? '<rect width="64" height="64" rx="8" fill="#160a12"/>' : '', bg ? 7 : 0) : orig(k, col, bg); });
shrineIconURL = wrap(shrineIconURL, function (orig, k) { return SIG.R['h_' + k] || orig(k); });
for (const e of window.SHRINE_BUFFS || []) { const k = e[0].replace(/shrine$/, ''); const u = SIG.R['h_' + k] || SIG.R['h_' + e[0]]; if (u) e[1] = u; }
SIG.BUFF = { expshrine: 'h_exp', skillshrine: 'h_skill', hot: 'x_hot', aspward: 'x_ring' };
BUFFBAR.list = wrap(BUFFBAR.list, function (orig, p, ...a) { const L = orig.call(this, p, ...a);
  for (const b of L) { const u = SIG.R[SIG.BUFF[b.key]]; if (u) b.icon = u; else if (b.key === 'ward' && SIG.has('x_ward') && /%3Cpath|<path/.test(b.icon) && !/image%2Fwebp|image\/webp/.test(b.icon)) b.icon = SIG.R.x_ward; else if (b.key === 'rested' && SIG.has('d_campfire')) b.icon = SIG.tint('d_campfire', '#8ac8ff', '<rect width="64" height="64" rx="6" fill="#0a1626"/>', 6); }
  return L; });

// ---- the buttons: each one was a flat stencil filled with a colour, now it is a small gilded casting ----
SIG.buttons = function () {
  const by = new Map(), key = u => { const i = u.indexOf('%3Csvg'), j = u.lastIndexOf('svg%3E'); return i < 0 ? '' : u.slice(i, j).replace(/\\/g, ''); }; for (const n in UI_ICONS) if (this.has('u_' + n)) by.set(key(iconMask(n)), n);
  const out = [], walk = (rules, pre, post) => { for (const r of rules) { if (r.cssRules && r.cssRules.length && !r.selectorText) { const m = r.conditionText || (r.media && r.media.mediaText); walk(r.cssRules, m ? pre + `@media ${m}{` : pre, m ? '}' + post : post); continue; } if (!r.style) continue;
    const u = r.style.maskImage || r.style.webkitMaskImage; if (!u || u === 'none') continue; const n = by.get(key(u)); if (!n) continue;
    out.push(`${pre}${r.selectorText}{-webkit-mask:none!important;mask:none!important;background:center/contain no-repeat url("${this.R['u_' + n]}")!important;filter:drop-shadow(0 1px 1px #000)}${post}`); } };
  for (const s of document.styleSheets) { try { walk(s.cssRules, '', ''); } catch (e) { } }
  this.n = out.length; return out.join('\n');
};
{ const st = document.createElement('style'); st.id = 'signcss'; st.textContent = SIG.buttons() + `
#bMap.on::before{filter:brightness(1.5) drop-shadow(0 0 4px #ffb040)!important}
.eq .ph{opacity:.42!important;background-size:72%!important}
#ashbar{background-image:url("${giURL('burning-embers', '#ff8a3a')}")!important}
#qNem h3::before{background-image:url("${giURL('crowned-skull', '#ff5a4a')}")!important}#qBest summary::after{background-image:url("${giURL('evil-book', '#d8c080')}")!important}
#minimap{box-shadow:0 0 0 2px #0a0808!important;background:rgba(8,6,4,.72)!important}
#mapring{position:absolute;z-index:6;pointer-events:none;background:center/100% 100% no-repeat url("${GOTHIC_DATA.f_ring}");filter:drop-shadow(0 4px 8px rgba(0,0,0,.6))}#mapring[hidden]{display:none}body.winopen #mapring{visibility:hidden}`; document.head.appendChild(st); }

// ---- the ring round the small map; the map keeps its size, the iron stands just outside it ----
if (GOTHIC_DATA.f_ring) {
  const rg = document.createElement('div'); rg.id = 'mapring'; rg.hidden = true; MAP2.cv.after(rg); SIG.ring = rg; const K = 1.19;
  map2Mini = wrap(map2Mini, function (orig) { orig(); const cv = MAP2.cv, P = MAP2.pl; if (cv.hidden || !P) { rg.hidden = true; SIG.bar({ l: 9999, t: 0, s: 0 }, 0); return; } const s = Math.round(P.s * K), d = (s - P.s) / 2, k = P.l + '|' + P.t + '|' + s; if (rg.dataset.k !== k) { rg.dataset.k = k; rg.style.width = rg.style.height = s + 'px'; rg.style.left = P.l - d + 'px'; rg.style.top = P.t - d + 'px'; } rg.hidden = false; SIG.bar(P, d); });
  // the big life bar of the creature in front of you gives way to the map when both want the middle of the top edge
  SIG.bar = (P, d) => { const b = $('#monbar'), W = VW(), lim = P.l - d - 6, hit = P.t - d < 90 && P.l < W / 2 + 240 && P.l + P.s > W / 2 - 240, w = Math.min(360, lim - 206), k = hit && w > 150 ? w + '|' + lim : ''; if (SIG.bk === k) return; SIG.bk = k; b.style.width = k ? w + 'px' : ''; b.style.left = k ? lim - 28 - w / 2 + 'px' : ''; };
  map2Place = wrap(map2Place, function (orig) { const P = orig(); if (P.s < 90) return P; const q = Math.round(P.s * (K - 1) / 2); return { l: P.l + q - 2, t: P.t + q - 2, s: P.s - 2 * q + 4 }; });
  setInterval(() => { if (!rg.hidden && (MAP2.cv.hidden || MAP2.mode !== 1)) { rg.hidden = true; SIG.bar({ l: 9999, t: 0, s: 0 }, 0); } }, 200);
}
// ---- signs on the map: small pictures of the very things you will find there ----
{ const J = GOTHIC_DATA.mapmark || {}; for (const k in J) { const i = new Image(); i.onload = () => { SIG.M[k] = i; }; i.src = J[k]; } }
map2Draw = wrap(map2Draw, function (orig, c, o) { const r = orig(c, o);
  try { const z = G.zone, p = G.player, q = o.S / T * Math.SQRT1_2, sz = o.mini ? 15 : 27;
    for (const ob of z.objects) { const im = SIG.M[ob.k]; if (!im || (ob.k === 'chest' && ob.used) || !z.explored[wt(ob.z) * z.W + wt(ob.x)]) continue; const dx = ob.x - p.x, dz = ob.z - p.z, s = ob.k === 'chest' ? sz * 0.8 : ob.k === 'exit' ? sz * 1.15 : sz;
      c.globalAlpha = ob.k === 'shrine' && ob.used ? 0.45 : 1; c.drawImage(im, o.cx + (dx - dz) * q - s / 2, o.cy + (dx + dz) * q * 0.5 - s * 0.62, s, s); } c.globalAlpha = 1; } catch (e) { c.globalAlpha = 1; }
  return r; });

// ---- spells: the shapes of light ----
{ const S = GOTHIC_DATA.spells || {}, pick = a => Object.fromEntries(Object.keys(S).filter(k => k[0] === a).map(k => [k.slice(2), S[k]])); KFX.init(pick('k')); KVFX.init(pick('v')); }
