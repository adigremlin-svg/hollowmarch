// v16: painted skill icons; the outlines are our own since v142 (glyphs.py)
const SKILL_HUE = (() => {
  const h = {}; const set = (c, ids) => ids.split(' ').forEach(i => h[i] = c);
  set('#ffa040', 'cinder pyrelore emberrain'); set('#a8e2ff', 'rime winterheart glacial'); set('#fff27a', 'arclattice');
  set('#9cb4ff', 'wellspring'); set('#c8a0ff', 'veilstep portal');
  set('#f2e6c6', 'marrowlance osseinmastery gravecall gravelore ossuaryward ribcage gravegolem golemforge gravechanter nightofgraves borrowedgrave');
  set('#a6e860', 'marrowrot hexrot'); set('#ff9a50', 'corpseburst'); set('#d07aff', 'dreadlore withering hexdread'); set('#ff6a7a', 'hexleech');
  set('#e4e8ee', 'attack cleave tempest blademastery shatter'); set('#ffd070', 'warhymn dreadroar'); set('#c6ced8', 'ironskin'); set('#ff6060', 'unbroken bloodrage');
  set('#6ae0e8', 'tidelance surgewave maelstrom drowningcurse brinehide leviathanform tidemastery riptidestep deepcall');
  return h;
})();
const _classicSkillIcon = skillIconURL;
skillIconURL = function (id) {
  const body = SKILL_GI[id]; let on = true; try { on = localStorage.getItem('hollowmarch_gicons') !== '0'; } catch (e) {}
  if (!body || !on) return _classicSkillIcon(id);
  const k = 'gi_' + id; if (ICON_CACHE[k]) return ICON_CACHE[k];
  const S = SKILLS[id] || {}, hue = SKILL_HUE[id] || '#e8d8b0', passive = S.type === 'passive';
  const bg = { warden: '#4a1a12', emberwitch: '#2a1648', bonebinder: '#14301e', tidecaller: '#0a3040' }[S.cls] || '#3a2c1a';
  const frame = passive ? '#8d96a8' : '#c9a060';
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><defs>`
    + `<radialGradient id="b" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="${bg}"/><stop offset=".55" stop-color="${bg}" stop-opacity=".55"/><stop offset="1" stop-color="#050403"/></radialGradient>`
    + `<radialGradient id="h" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="${hue}" stop-opacity=".35"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${hue}"/><stop offset="1" stop-color="${hue}" stop-opacity=".75"/></linearGradient></defs>`
    + `<rect width="48" height="48" fill="url(#b)"/><circle cx="24" cy="23" r="20" fill="url(#h)"/>`
    + `<g transform="translate(5.5 5) scale(${37 / 512})" fill="url(#g)" stroke="#000" stroke-width="22" stroke-linejoin="round" paint-order="stroke">${body.replace(/fill="currentColor"/g, '')}</g>`
    + `<rect x="1" y="1" width="46" height="46" rx="${passive ? 9 : 3}" fill="none" stroke="#000" stroke-width="2.4"/>`
    + `<rect x="2.2" y="2.2" width="43.6" height="43.6" rx="${passive ? 8 : 2.4}" fill="none" stroke="${frame}" stroke-width="1.4"/></svg>`;
  return ICON_CACHE[k] = svgURL(s);
};
