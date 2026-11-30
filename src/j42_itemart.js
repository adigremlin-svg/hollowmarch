// ===================== v41: painted item art =====================
// Every weapon and armour base, every set piece and every unique gets its own picture, drawn from a game-icons.net glyph
// (CC BY 3.0) with a material gradient (steel, gold, bone, wood, glass...) and a glow in the item's rarity colour.
// Follows the "Painted icons" menu toggle; turned off, the classic drawings come back.
const IA = {
  on() { try { return localStorage.getItem('hollowmarch_gicons') !== '0'; } catch (e) { return true; } },
  pick(it) { const M = IA_MAP; if (it.rarity === 'set' && M.SETP[it.set + ':' + it.piece]) return M.SETP[it.set + ':' + it.piece];
    if (it.rarity === 'unique' && it.uniq && M.UNIQ[it.uniq]) return M.UNIQ[it.uniq]; return M.BASE[it.base]; },
  glow: { magic: '#6a7cff', rare: '#f0d040', set: '#3ee03e', unique: '#e8a030' },
  url(it) {
    const B = BASES[it.base], P = this.pick(it); if (!B || !P) return null;
    const [g, matK] = P, w = B.w * 20, h = B.h * 20, fit = IA_FIT[g + '|' + w + '|' + h], body = IA_GLYPH[g]; if (!fit || !body) return null;
    const key = 'ia|' + g + '|' + matK + '|' + w + '|' + h + '|' + it.rarity; if (ICON_CACHE[key]) return ICON_CACHE[key];
    const [c0, c1, c2] = IA_MAP.MAT[matK], glow = this.glow[it.rarity], sc = +fit.match(/scale\(([\d.]+)/)[1], sw = (1.1 / sc).toFixed(1);
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}"><defs>`
      + `<linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
      + (glow ? `<radialGradient id="r" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="${glow}" stop-opacity="${it.rarity === 'magic' ? .22 : .38}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>` : '')
      + `</defs>${glow ? `<rect width="${w}" height="${h}" fill="url(#r)"/>` : ''}`
      + `<g transform="translate(.9 1.2)" opacity=".55"><g transform="${fit}" fill="#000">${body}</g></g>`
      + `<g transform="${fit}" fill="url(#m)" stroke="#0c0a08" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${body}</g>`
      + (glow && it.rarity !== 'magic' ? `<g transform="${fit}" fill="none" stroke="${glow}" stroke-width="${(0.5 / sc).toFixed(1)}" opacity=".55">${body}</g>` : '') + '</svg>';
    return ICON_CACHE[key] = svgURL(s);
  },
};
itemIconURL = wrap(itemIconURL, function (orig, it) { try { if (it && IA.on() && !it.shard && !it.rune) { const u = IA.url(it); if (u) return u; } } catch (e) { console.warn('item art', e); } return orig(it); });
// the existing toggle now covers both skill and item pictures; changing it redraws the open panels
document.addEventListener('change', e => { if (e.target && e.target.id === 'giChk') setTimeout(() => { try { UI.renderInv && UI.renderInv(); UI.renderBelt && UI.renderBelt(); } catch (er) { } }, 0); });
window.__IA = { IA, BASES, SETS, UNIQUES, ICON_CACHE, IA_MAP, icon: it => itemIconURL(it), makeSetItem, makeUnique, newItem };
