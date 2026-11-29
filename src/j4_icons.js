
// ===================== INLINE SVG ICONS =====================
const ICON_CACHE = {};
const svgURL = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
function svgWrap(w, h, defs, body) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}"><defs>${defs}</defs>${body}</svg>`; }
const DEFS = `<linearGradient id="st" x1="0" x2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".5" stop-color="#a7adb5"/><stop offset="1" stop-color="#5d636b"/></linearGradient>
<linearGradient id="dk" x1="0" x2="1"><stop offset="0" stop-color="#8a8f96"/><stop offset="1" stop-color="#3a3e44"/></linearGradient>
<linearGradient id="wd" x1="0" x2="1"><stop offset="0" stop-color="#8a6240"/><stop offset="1" stop-color="#4a3020"/></linearGradient>
<linearGradient id="gd" x1="0" x2="1"><stop offset="0" stop-color="#f4d690"/><stop offset=".5" stop-color="#c9a040"/><stop offset="1" stop-color="#7a5a1a"/></linearGradient>
<linearGradient id="lt" x1="0" x2="1"><stop offset="0" stop-color="#8a5a3a"/><stop offset="1" stop-color="#3e2616"/></linearGradient>
<linearGradient id="bn" x1="0" x2="1"><stop offset="0" stop-color="#f2ead2"/><stop offset="1" stop-color="#a89a78"/></linearGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
function tintDefs(c) { return `<linearGradient id="tn" x1="0" x2="1"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient><radialGradient id="tg"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="#000"/></radialGradient>`; }
const ICONS = {
  sword: (c) => `<path d="M20 2 L24 9 L23.5 41 L16.5 41 L16 9Z" fill="url(#st)" stroke="#222" stroke-width=".6"/><path d="M20 6 V39" stroke="#6a7078" stroke-width="1"/><rect x="7" y="41" width="26" height="4" rx="1.5" fill="${c.trim}"/><rect x="18" y="45" width="4" height="10" fill="url(#lt)"/><circle cx="20" cy="57" r="3" fill="${c.trim}"/>`,
  axe: (c) => `<rect x="18" y="8" width="4.5" height="50" rx="1.5" fill="url(#wd)"/><path d="M21 10 Q32 8 37 2 Q40 16 37 30 Q32 24 21 22Z" fill="url(#st)" stroke="#222" stroke-width=".6"/><path d="M19 12 Q12 14 8 10 L9 20 Q13 18 19 20Z" fill="url(#dk)"/><rect x="17" y="9" width="6.5" height="13" fill="${c.trim}" opacity=".85"/>`,
  mace: (c) => `<rect x="18" y="20" width="4.5" height="38" rx="1.5" fill="url(#wd)"/><circle cx="20.2" cy="13" r="9" fill="url(#dk)" stroke="#222" stroke-width=".6"/>${[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2; return `<path d="M${20.2 + Math.cos(a) * 7} ${13 + Math.sin(a) * 7} L${20.2 + Math.cos(a) * 13} ${13 + Math.sin(a) * 13} L${20.2 + Math.cos(a + .4) * 8} ${13 + Math.sin(a + .4) * 8}Z" fill="url(#st)"/>`; }).join('')}<rect x="17" y="21" width="6.5" height="3" fill="${c.trim}"/>`,
  polearm: (c) => `<rect x="18" y="14" width="4" height="64" rx="1.5" fill="url(#wd)"/><path d="M20 1 L27 10 Q34 22 22 30 L18 30 L18 14Z" fill="url(#st)" stroke="#222" stroke-width=".6"/><path d="M18 18 L9 14 L12 24 L18 24Z" fill="url(#dk)"/><rect x="16.5" y="29" width="7" height="3" fill="${c.trim}"/>`,
  bow: (c) => `<path d="M24 3 Q2 40 24 77" fill="none" stroke="url(#wd)" stroke-width="5" stroke-linecap="round"/><path d="M24 3 L24 77" stroke="#ddd" stroke-width=".8"/><rect x="9" y="36" width="5" height="8" rx="1" fill="${c.trim}"/><path d="M30 20 L30 60" stroke="#8a6240" stroke-width="1.5"/><path d="M27 20 L30 14 L33 20Z" fill="url(#st)"/>`,
  staff: (c) => `<path d="M21 78 Q17 60 21 44 Q25 30 19 16" fill="none" stroke="url(#wd)" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="10" r="11" fill="url(#gl)" opacity=".6"/><path d="M20 2 L25 10 L20 18 L15 10Z" fill="url(#tg)"/><path d="M14 16 Q12 8 16 4 M26 16 Q28 8 24 4" stroke="#5a3a24" stroke-width="2" fill="none"/>`,
  wand: (c) => `<rect x="9" y="14" width="3" height="24" rx="1.4" fill="url(#bn)"/><circle cx="10.5" cy="9" r="6.5" fill="url(#bn)" stroke="#5a5040" stroke-width=".5"/><circle cx="8.2" cy="8.5" r="1.4" fill="#222"/><circle cx="12.8" cy="8.5" r="1.4" fill="#222"/><path d="M8 13 h5" stroke="#444" stroke-width=".8"/><circle cx="10.5" cy="24" r="1.6" fill="${c.trim}"/>`,
  helm: (c) => `<path d="M5 26 Q5 5 20 4 Q35 5 35 26 L35 34 L27 34 L27 22 L13 22 L13 34 L5 34Z" fill="url(#st)" stroke="#222" stroke-width=".7"/><path d="M18.5 22 H21.5 V32 H18.5Z" fill="url(#dk)"/><path d="M5 20 H35" stroke="${c.trim}" stroke-width="2"/><circle cx="20" cy="9" r="1.5" fill="${c.trim}"/>`,
  cap: (c) => `<path d="M6 28 Q6 7 20 6 Q34 7 34 28 Q20 24 6 28Z" fill="url(#lt)" stroke="#222" stroke-width=".7"/><path d="M8 22 Q20 18 32 22" stroke="#2a1a10" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/>`,
  armor: (c) => `<path d="M8 6 L15 3 Q20 8 25 3 L32 6 L38 14 L33 22 L32 54 Q20 59 8 54 L7 22 L2 14Z" fill="url(#st)" stroke="#222" stroke-width=".7"/><path d="M20 8 V54" stroke="#6a7078"/><path d="M9 30 H31 M9 40 H31" stroke="${c.trim}" stroke-width="1.5"/>${[14, 26].map(x => `<circle cx="${x}" cy="18" r="1.2" fill="#333"/>`).join('')}`,
  jerkin: (c) => `<path d="M8 6 L15 3 Q20 8 25 3 L32 6 L37 14 L32 21 L32 54 Q20 58 8 54 L8 21 L3 14Z" fill="url(#lt)" stroke="#222" stroke-width=".7"/>${[14, 22, 30, 38, 46].map(y => `<path d="M9 ${y} H31" stroke="#2a1a10" stroke-dasharray="2 2"/>`).join('')}`,
  shield: (c) => `<path d="M4 4 H36 V24 Q34 46 20 56 Q6 46 4 24Z" fill="url(#tn)" stroke="${c.trim}" stroke-width="2"/><circle cx="20" cy="24" r="5" fill="url(#st)"/><path d="M20 8 V18 M20 30 V48 M8 24 H14 M26 24 H32" stroke="${c.trim}" stroke-width="1.5"/>`,
  buckler: (c) => `<circle cx="20" cy="30" r="17" fill="url(#wd)" stroke="url(#st)" stroke-width="3"/><circle cx="20" cy="30" r="5" fill="url(#st)"/>`,
  gloves: (c) => `<path d="M8 36 L8 18 Q8 14 11 14 L11 8 Q13 5 15 8 L15 6 Q17 3 19 6 L19 7 Q21 4 23 7 L23 10 Q25 8 27 11 L27 22 L31 18 Q34 18 33 22 L28 32 L28 36Z" fill="url(#dk)" stroke="#222" stroke-width=".7"/><rect x="7" y="31" width="22" height="6" fill="${c.trim}" opacity=".8"/>`,
  boots: (c) => `<path d="M10 4 H24 V24 L34 28 Q37 30 36 35 L8 35 Q7 30 10 28Z" fill="url(#lt)" stroke="#222" stroke-width=".7"/><path d="M10 10 H24 M10 16 H24" stroke="${c.trim}" stroke-width="1.4"/><path d="M8 35 H36" stroke="#111" stroke-width="2"/>`,
  belt: (c) => `<rect x="2" y="14" width="36" height="12" rx="2" fill="url(#lt)" stroke="#222" stroke-width=".6"/><rect x="15" y="12" width="10" height="16" rx="1.5" fill="none" stroke="${c.trim}" stroke-width="2.5"/><path d="M20 16 V24" stroke="${c.trim}" stroke-width="2"/>${[6, 10, 30, 34].map(x => `<circle cx="${x}" cy="20" r="1" fill="#c8b080"/>`).join('')}`,
  ring: (c) => `<circle cx="10" cy="12" r="5.5" fill="none" stroke="url(#gd)" stroke-width="2.6"/><path d="M10 2 L13 6 L10 9 L7 6Z" fill="url(#tg)" stroke="#000" stroke-width=".3"/>`,
  amulet: (c) => `<path d="M3 2 Q10 12 17 2" fill="none" stroke="url(#gd)" stroke-width="1.2"/><circle cx="10" cy="12" r="5" fill="url(#gd)"/><circle cx="10" cy="12" r="3" fill="url(#tg)"/><path d="M10 17 L10 19" stroke="url(#gd)" stroke-width="1.5"/>`,
  potion: (c) => `<path d="M8 2 H12 V6 Q17 8 17 13 Q17 18.5 10 18.5 Q3 18.5 3 13 Q3 8 8 6Z" fill="#1a1a22" stroke="#9aa" stroke-width=".6"/><path d="M4 12 Q10 10 16 12 Q16.5 17.5 10 17.5 Q3.5 17.5 4 12Z" fill="${c.liquid}"/><rect x="7.5" y="1" width="5" height="2.5" fill="#7a5a3a"/><path d="M6 9 Q5 12 6 14" stroke="#fff" stroke-width=".8" opacity=".6" fill="none"/>`,
  scroll: (c) => `<rect x="4" y="4" width="12" height="12" fill="#d8c8a0" stroke="#6a5a3a" stroke-width=".5"/><rect x="2.5" y="3" width="15" height="2.6" rx="1.3" fill="#b8a070"/><rect x="2.5" y="14.5" width="15" height="2.6" rx="1.3" fill="#b8a070"/><path d="M7 8 H13 M7 10.5 H12 M7 13 H11" stroke="#3a5aa0" stroke-width=".7"/><circle cx="14" cy="11" r="1.6" fill="#3a6aff" opacity=".8"/>`,
  key: (c) => `<circle cx="6" cy="6" r="3.6" fill="none" stroke="url(#gd)" stroke-width="1.8"/><path d="M8.5 8.5 L16 16 M13 13 L15 11 M15 15 L17 13" stroke="url(#gd)" stroke-width="1.8"/>`,
  rune: (c) => `<path d="M10 1 Q17 2 18 9 Q18 17 10 19 Q2 17 2 9 Q3 2 10 1Z" fill="#3a3632" stroke="#1a1816" stroke-width=".6"/><path d="M10 1 Q17 2 18 9 Q12 6 4 7 Q4 3 10 1Z" fill="#5a5650" opacity=".7"/><g stroke="#ff9a2e" stroke-width="1.4" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 1px #ff6a00)">${c.glyph}</g>`,
  shard: (c) => `<path d="M10 1 L16 7 L13 19 L7 19 L4 7Z" fill="url(#tg)" stroke="#000" stroke-width=".4"/><path d="M10 1 L10 19 M4 7 L16 7" stroke="#fff" stroke-width=".4" opacity=".5"/>`,
  gold: (c) => `${[[6, 14], [11, 15], [9, 11], [14, 12], [7, 8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2" fill="url(#gd)" stroke="#5a4010" stroke-width=".4"/>`).join('')}`,
};
const RUNE_GLYPHS = {
  ashe: '<path d="M10 5 V15 M6 8 L10 5 L14 8"/>', vyrn: '<path d="M6 5 L10 15 L14 5 M8 10 H12"/>', quel: '<path d="M7 5 V15 M7 10 L13 5 M7 10 L13 15"/>',
  morr: '<path d="M6 15 V5 L10 10 L14 5 V15"/>', skarn: '<path d="M13 5 Q6 7 10 10 Q14 13 7 15 M10 4 V16"/>',
  velk: '<path d="M6 5 L10 15 L14 5 M10 15 V9"/>', drath: '<path d="M7 5 V15 Q14 15 14 10 Q14 5 7 5 M10 8 L12 12"/>'
};
function itemIconURL(it) {
  const key = it.base + '|' + it.rarity + '|' + (it.rune || '') + (it.shard || '') + (it.grade || ''); if (ICON_CACHE[key]) return ICON_CACHE[key];
  const B = BASES[it.base]; const w = B.w * 20, h = B.h * 20;
  const trim = it.rarity === 'set' ? '#4ee04e' : it.rarity === 'unique' ? '#e0b860' : it.rarity === 'rare' ? '#d8c84a' : it.rarity === 'magic' ? '#7a8cff' : '#8a7a5a';
  const liquid = B.liquid || '#c01818';
  const tint = it.shard ? SHARDS[it.shard].color : B.tint || (it.rarity === 'unique' ? '#c9a040' : it.rarity === 'rare' ? '#d0c040' : it.rarity === 'magic' ? '#5060e0' : '#7a2a20');
  const c = { trim, liquid, glyph: RUNE_GLYPHS[it.rune] || '' };
  let body = ICONS[B.icon](c); if (it.shard && (it.grade || 1) > 1) body += Array.from({ length: it.grade }, (_, i) => `<circle cx="${4 + i * 4}" cy="${h - 4}" r="1.6" fill="#fff" opacity=".85"/>`).join('');
  const url = svgURL(svgWrap(w, h, DEFS + tintDefs(tint), body));
  ICON_CACHE[key] = url; return url;
}
const SKILL_ICON_BODY = {
  attack: `<path d="M10 38 L34 10 M14 10 L38 38" stroke="#ddd" stroke-width="4" stroke-linecap="round"/><path d="M8 34 l6 6 M34 34 l6 6" stroke="#c9a040" stroke-width="4"/>`,
  cleave: `<path d="M8 40 Q24 4 42 14" stroke="#ff4a3a" stroke-width="3" fill="none"/><path d="M20 30 L30 12 L40 18 Q38 28 26 32Z" fill="#c8ccd2"/><path d="M8 42 L22 28" stroke="#8a6240" stroke-width="4"/>`,
  tempest: `${[0, 1, 2].map(i => `<path d="M24 24 Q${24 + 14 * Math.cos(i * 2.1)} ${24 + 14 * Math.sin(i * 2.1)} ${24 + 18 * Math.cos(i * 2.1 + 1)} ${24 + 18 * Math.sin(i * 2.1 + 1)}" stroke="#e8e8f0" stroke-width="3" fill="none"/>`).join('')}<circle cx="24" cy="24" r="5" fill="#ff6a3a"/>`,
  warhymn: `<path d="M10 30 Q16 14 34 10 L36 16 Q22 20 16 34Z" fill="#c9a040"/><path d="M36 22 Q42 26 40 34 M32 28 Q36 31 35 36" stroke="#ffe08a" stroke-width="2" fill="none"/>`,
  ironskin: `<path d="M10 8 H38 V24 Q36 38 24 44 Q12 38 10 24Z" fill="#8a8f96" stroke="#ddd" stroke-width="2"/><path d="M18 22 l6 6 l8 -12" stroke="#ffe08a" stroke-width="3" fill="none"/>`,
  blademastery: `<path d="M24 4 L28 12 L27 36 L21 36 L20 12Z" fill="#dde"/><rect x="14" y="36" width="20" height="3" fill="#c9a040"/><path d="M24 39 V46" stroke="#8a6240" stroke-width="3"/><circle cx="36" cy="10" r="4" fill="#ffd040"/>`,
  unbroken: `<path d="M24 42 Q6 28 10 16 Q14 8 24 15 Q34 8 38 16 Q42 28 24 42Z" fill="#b01818"/><path d="M14 22 H34" stroke="#888" stroke-width="3" stroke-dasharray="4 2"/>`,
  cinder: `<circle cx="28" cy="20" r="10" fill="#ff7a20"/><circle cx="30" cy="18" r="5" fill="#ffe08a"/><path d="M20 26 Q10 34 6 42 M24 30 Q18 38 16 44 M18 22 Q8 26 4 32" stroke="#ff4a10" stroke-width="3" fill="none"/>`,
  pyrelore: `<rect x="10" y="20" width="28" height="20" fill="#5a2a1a" stroke="#c9a040"/><path d="M24 6 Q32 14 28 20 Q24 16 22 20 Q16 14 24 6Z" fill="#ff7a20"/>`,
  rime: `${[0, 1, 2, 3, 4, 5].map(i => `<path d="M24 24 L${24 + 18 * Math.cos(i * Math.PI / 3)} ${24 + 18 * Math.sin(i * Math.PI / 3)}" stroke="#bfe6ff" stroke-width="2.5"/>`).join('')}<circle cx="24" cy="24" r="19" fill="none" stroke="#5ab0ff" stroke-width="2"/>`,
  winterheart: `<path d="M24 6 L34 20 L24 42 L14 20Z" fill="#8fd0ff" stroke="#fff" stroke-width="1.5"/><path d="M14 20 H34 M24 6 V42" stroke="#fff" stroke-width=".8"/>`,
  wellspring: `<path d="M24 6 Q36 22 34 30 Q32 40 24 40 Q16 40 14 30 Q12 22 24 6Z" fill="#3a6aff"/><path d="M20 30 Q24 26 28 30" stroke="#bcd" stroke-width="2" fill="none"/>`,
  veilstep: `<circle cx="14" cy="32" r="7" fill="none" stroke="#a080ff" stroke-width="2" stroke-dasharray="3 2"/><circle cx="34" cy="16" r="7" fill="#a080ff" opacity=".8"/><path d="M18 28 L30 20" stroke="#fff" stroke-width="2" stroke-dasharray="2 3"/>`,
  marrowlance: `<path d="M6 42 L36 12" stroke="#eadfc0" stroke-width="5" stroke-linecap="round"/><path d="M36 12 L44 4 L40 16Z" fill="#eadfc0"/><circle cx="8" cy="40" r="4" fill="#eadfc0"/>`,
  osseinmastery: `<circle cx="24" cy="20" r="11" fill="#eadfc0"/><circle cx="20" cy="19" r="3" fill="#111"/><circle cx="28" cy="19" r="3" fill="#111"/><path d="M10 40 L38 30 M10 30 L38 40" stroke="#eadfc0" stroke-width="4"/>`,
  gravecall: `<path d="M4 40 H44" stroke="#5a4a3a" stroke-width="4"/><path d="M20 40 V24 L16 14 M20 24 L24 12 M20 24 L28 14 M20 30 L30 26" stroke="#eadfc0" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="12" r="3" fill="#6f6"/>`,
  gravelore: `<path d="M14 42 V18 Q14 8 24 8 Q34 8 34 18 V42Z" fill="#6a6a70"/><path d="M24 14 V30 M18 20 H30" stroke="#9f9" stroke-width="3"/>`,
  hexrot: `<circle cx="24" cy="22" r="13" fill="#3a0a0a" stroke="#ff3030" stroke-width="2"/><circle cx="19" cy="20" r="3" fill="#ff4040"/><circle cx="29" cy="20" r="3" fill="#ff4040"/><path d="M18 30 L22 27 L26 30 L30 27" stroke="#ff4040" stroke-width="2" fill="none"/>`,
  dreadlore: `<path d="M4 24 Q24 6 44 24 Q24 42 4 24Z" fill="#2a0a1a" stroke="#c04060" stroke-width="2"/><circle cx="24" cy="24" r="7" fill="#ff3060"/><circle cx="24" cy="24" r="2.5" fill="#000"/>`,
  shatter: `<path d="M6 40 H42" stroke="#6a4a2a" stroke-width="4"/><path d="M24 40 L18 30 L24 26 L20 16 M24 40 L32 32 L28 24 L34 18 M24 40 L10 36 M24 40 L38 37" stroke="#ffb050" stroke-width="2.5" fill="none"/><path d="M22 4 H28 V22 H22Z" fill="#8a8f96"/><rect x="16" y="2" width="18" height="6" fill="#c8ccd2"/>`,
  dreadroar: `<path d="M10 14 Q24 4 38 14 L34 34 Q24 42 14 34Z" fill="#5a2a1a"/><path d="M16 26 Q24 36 32 26 L30 32 Q24 36 18 32Z" fill="#200"/><path d="M18 27 l2 4 l2 -4 l2 4 l2 -4 l2 4 l2 -4" stroke="#eee" stroke-width="1.5" fill="none"/><circle cx="18" cy="18" r="2.5" fill="#ff5030"/><circle cx="30" cy="18" r="2.5" fill="#ff5030"/><path d="M40 20 Q46 24 40 30 M42 14 Q50 24 42 36" stroke="#ff7050" stroke-width="2" fill="none"/>`,
  bloodrage: `<path d="M24 4 Q38 22 34 32 Q30 42 24 42 Q18 42 14 32 Q10 22 24 4Z" fill="#b01010"/><path d="M18 26 L22 30 L18 34 M30 26 L26 30 L30 34" stroke="#ffcc80" stroke-width="2.5" fill="none"/><path d="M24 12 V20" stroke="#ff8080" stroke-width="2"/>`,
  emberrain: `<path d="M8 10 Q24 2 40 10 Q42 16 34 16 H14 Q6 16 8 10Z" fill="#3a2a2a"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${10 + i * 7} ${20 + (i % 2) * 4} l-4 12" stroke="#ff7a20" stroke-width="3" stroke-linecap="round"/><circle cx="${6 + i * 7}" cy="${33 + (i % 2) * 4}" r="2.5" fill="#ffd080"/>`).join('')}<path d="M4 44 H44" stroke="#ff4a10" stroke-width="2"/>`,
  glacial: `${[-1, 0, 1].map(i => `<path d="M8 ${24 + i * 12} L36 ${24 + i * 4} L44 ${24 + i * 2} L36 ${28 + i * 4}Z" fill="#bfe8ff" stroke="#5ab0ff" stroke-width="1"/>`).join('')}`,
  arclattice: `<path d="M6 8 L18 20 L12 24 L26 34 L22 38 L42 44" stroke="#fff6a0" stroke-width="3" fill="none" stroke-linejoin="bevel"/><path d="M18 20 L34 10 M26 34 L40 24" stroke="#bcd8ff" stroke-width="2" fill="none"/><circle cx="34" cy="10" r="3" fill="#fff"/><circle cx="40" cy="24" r="3" fill="#fff"/><circle cx="42" cy="44" r="3" fill="#fff"/>`,
  corpseburst: `<circle cx="24" cy="26" r="16" fill="#ff6a20" opacity=".45"/><circle cx="24" cy="26" r="9" fill="#ffd080" opacity=".8"/><path d="M24 26 L10 10 M24 26 L40 12 M24 26 L8 38 M24 26 L40 40 M24 26 L24 6" stroke="#eadfc0" stroke-width="3" stroke-linecap="round"/>`,
  gravegolem: `<path d="M12 44 L14 24 Q10 18 14 12 H34 Q38 18 34 24 L36 44Z" fill="#6a5a44" stroke="#3a3024" stroke-width="2"/><rect x="18" y="6" width="12" height="10" fill="#7a6a50"/><circle cx="21" cy="11" r="2" fill="#6f9"/><circle cx="27" cy="11" r="2" fill="#6f9"/><path d="M18 26 L22 30 M30 24 L26 32 M20 36 H28" stroke="#3a3024" stroke-width="2"/>`,
  withering: `<circle cx="24" cy="24" r="15" fill="#1a0a2a" stroke="#9a40ff" stroke-width="2"/><path d="M24 34 Q16 26 20 16 Q24 22 24 14 Q28 22 30 18 Q32 28 24 34Z" fill="#6a3a8a"/><path d="M10 40 Q16 34 14 28 M38 40 Q32 34 34 28" stroke="#9a40ff" stroke-width="2" fill="none"/>`,
  portal: `<ellipse cx="24" cy="24" rx="12" ry="18" fill="none" stroke="#4aa0ff" stroke-width="4"/><ellipse cx="24" cy="24" rx="6" ry="11" fill="#2a60ff" opacity=".7"/>`,
};
function skillIconURL(id) {
  const k = 'sk_' + id; if (ICON_CACHE[k]) return ICON_CACHE[k];
  const col = { warden: '#3a1410', emberwitch: '#1a1030', bonebinder: '#0e1a12', tidecaller: '#08202c' }[SKILLS[id]?.cls] || '#201a14';
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><defs><radialGradient id="b"><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="#000"/></radialGradient></defs><rect width="48" height="48" fill="url(#b)"/>${SKILL_ICON_BODY[id] || SKILL_ICON_BODY.attack}<rect x="1" y="1" width="46" height="46" fill="none" stroke="#6b5535" stroke-width="2"/></svg>`;
  return ICON_CACHE[k] = svgURL(s);
}
function cursorURL() {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28"><path d="M2 2 L18 8 L12 11 L22 22 L19 25 L9 14 L6 20Z" fill="#c9a463" stroke="#2a1a08" stroke-width="1.5"/><path d="M4 4 L14 8" stroke="#fff2c8" stroke-width="1"/></svg>`;
  return `url("${svgURL(s)}") 2 2, auto`;
}
const SLOT_PH = { head: 'helm', amulet: 'amulet', rh: 'sword', lh: 'shield', torso: 'armor', ringL: 'ring', ringR: 'ring', belt: 'belt', gloves: 'gloves', boots: 'boots' };
function slotPlaceholderURL(slot) { const k = 'ph_' + slot; if (ICON_CACHE[k]) return ICON_CACHE[k]; const ic = SLOT_PH[slot]; const sz = { helm: [40, 40], amulet: [20, 20], sword: [40, 60], shield: [40, 60], armor: [40, 60], ring: [20, 20], belt: [40, 40], gloves: [40, 40], boots: [40, 40] }[ic]; return ICON_CACHE[k] = svgURL(svgWrap(sz[0], sz[1], DEFS + tintDefs('#555'), ICONS[ic]({ trim: '#777', liquid: '#777', glyph: '' }))); }
