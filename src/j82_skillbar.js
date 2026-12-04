// ---- v90: easy skill buttons. A pencil on the phone pad (and a button in the Skills window) opens an editor:
// tap a button, then tap the skill it should hold. Two sets of buttons, swapped with one tap (⇄).
const SKB = { sel: 'L' };
SKB.tr = s => { try { return LANGX.tr(s); } catch (e) { return s; } };
SKB.acts = p => Object.keys(SKILLS).filter(id => SKILLS[id].cls === p.cls && SKILLS[id].type === 'active' && p.skills[id]);
SKB.ok = (p, id) => id && SKILLS[id] && (id === 'attack' || (p.skills[id] && SKILLS[id].type === 'active'));
SKB.init = function (p) { const B = p.binds; if (!Array.isArray(B.pad)) B.pad = [null, null, null, null, null, null]; if (!Array.isArray(B.sets)) { B.sets = [{ L: B.L, pad: B.pad.slice() }, { L: B.L, pad: B.pad.slice() }]; B.cur = 0; } return B; };
// the six phone buttons: chosen ones stay where they were put, empty ones fill with other learned skills
SKB.list = function (p, orig) {
  const B = SKB.init(p), auto = orig.filter(id => !B.pad.includes(id) && id !== B.L), used = new Set([B.L]), out = [];
  for (let i = 0; i < 6; i++) { let id = B.pad[i]; if (!SKB.ok(p, id) || id === 'attack' || used.has(id)) id = null; if (!id) while (auto.length && !id) { const a = auto.shift(); if (!used.has(a)) id = a; } if (id) { used.add(id); out.push(id); } }
  return out;
};
TOUCH.padList = wrap(TOUCH.padList, function (orig) { const r = orig.call(this); try { const p = G.player; const all = [...r, ...SKB.acts(p)]; return SKB.list(p, [...new Set(all)]); } catch (e) { return r; } });
SKB.sync = function (p) { const B = SKB.init(p); B.sets[B.cur || 0] = { L: B.L, pad: B.pad.slice() }; B.F = B.F || {}; for (let i = 0; i < 6; i++) { if (B.pad[i]) B.F[i + 1] = B.pad[i]; } if (B.pad[0] && (!B.R || B.R === 'attack')) B.R = B.pad[0]; TOUCH.padKey = TOUCH.padSKey = null; UI._ks = null; };
SKB.swap = function () {
  const p = G.player; if (!p) return; const B = SKB.init(p); B.sets[B.cur || 0] = { L: B.L, pad: B.pad.slice() }; B.cur = 1 - (B.cur || 0); const S = B.sets[B.cur];
  B.L = SKB.ok(p, S.L) ? S.L : 'attack'; B.pad = S.pad.slice(); if (B.pad[0] && SKB.ok(p, B.pad[0])) B.R = B.pad[0]; TOUCH.padKey = TOUCH.padSKey = null; UI._ks = null;
  AudioSys.play('click'); toast(SKB.tr('Skill set') + ' ' + (B.cur + 1), '#c9a463'); if (!$('#skbar').hidden) SKB.render();
};
SKB.open = function () { const p = G.player; if (!p) return; SKB.init(p); SKB.sel = 'L'; $('#skbar').hidden = false; SKB.render(); AudioSys.play('click'); };
SKB.close = function () { $('#skbar').hidden = true; try { saveGame(); } catch (e) { } };
SKB.render = function () {
  const p = G.player, B = SKB.init(p), el = $('#skbar'), tr = SKB.tr, ic = id => id ? `background-image:url('${skillIconURL(id)}')` : '';
  const shown = TOUCH.padList(); const touch = document.body.classList.contains('touch');
  const slot = (k, id, lbl, auto) => `<div class="sbs${SKB.sel === k ? ' on' : ''}${auto ? ' auto' : ''}" data-k="${k}"><i style="${ic(id)}"></i><span>${lbl}</span></div>`;
  let h = `<h2>${tr('Skill buttons')}</h2><button class="x" id="skbX">×</button>`;
  h += `<div class="sbsets"><button class="btn${(B.cur || 0) === 0 ? ' on' : ''}" data-set="0">${tr('Set')} 1</button><button class="btn${B.cur === 1 ? ' on' : ''}" data-set="1">${tr('Set')} 2</button></div>`;
  h += `<div class="sbrow">${slot('L', B.L || 'attack', touch ? tr('Big') : tr('Left'))}${[0, 1, 2, 3, 4, 5].map(i => slot(i, B.pad[i] || shown[i], touch ? String(i + 1) : 'F' + (i + 1), !B.pad[i])).join('')}</div>`;
  h += `<div class="sbhint">${tr('Tap a button above, then the skill it should use.')}</div><div class="sbgrid">`;
  const opts = ['attack', ...SKB.acts(p)]; h += opts.map(id => `<div class="sbk" data-id="${id}" title="${esc(SKILLS[id].name)}"><i style="${ic(id)}"></i><span>${esc(tr(SKILLS[id].name))}</span></div>`).join('');
  h += `</div><div class="sbacts"><button class="btn" id="skbClr">${tr('Clear this button')}</button><button class="btn" id="skbAuto">${tr('Fill automatically')}</button></div>`;
  el.innerHTML = h;
  el.querySelector('#skbX').onclick = () => SKB.close();
  el.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { if (+b.dataset.set !== (B.cur || 0)) SKB.swap(); });
  el.querySelectorAll('.sbs').forEach(s => s.onclick = () => { SKB.sel = s.dataset.k === 'L' ? 'L' : +s.dataset.k; AudioSys.play('click'); SKB.render(); });
  el.querySelectorAll('.sbk').forEach(s => s.onclick = () => { const id = s.dataset.id;
    if (SKB.sel === 'L') B.L = id;
    else { if (id === 'attack') { B.L = 'attack'; } else { const j = B.pad.indexOf(id); if (j >= 0 && j !== SKB.sel) B.pad[j] = B.pad[SKB.sel] || null; B.pad[SKB.sel] = id; if (SKB.sel === 0) B.R = id; } SKB.sel = Math.min(5, SKB.sel + 1); }
    SKB.sync(p); AudioSys.play('click'); SKB.render(); });
  el.querySelector('#skbClr').onclick = () => { if (SKB.sel === 'L') B.L = 'attack'; else B.pad[SKB.sel] = null; SKB.sync(p); SKB.render(); };
  el.querySelector('#skbAuto').onclick = () => { B.pad = [null, null, null, null, null, null]; SKB.sync(p); SKB.render(); };
};
{ const d = document.createElement('div'); d.id = 'skbar'; d.className = 'panel'; d.hidden = true; $('#app').appendChild(d);
  const st = document.createElement('style'); st.textContent = `#skbar{left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top,0px));width:min(560px,calc(100% - 20px));max-height:calc(100% - 20px);z-index:60}
#skbar .sbsets{display:flex;gap:6px;justify-content:center;margin-bottom:8px}#skbar .sbsets .btn{padding:4px 14px}
#skbar .sbrow{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
#skbar .sbs,#skbar .sbk{display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;font:600 11px 'Alegreya Sans',sans-serif;color:#cbbfa8;text-align:center}
#skbar .sbs i{width:50px;height:50px;border:2px solid #6b5535;border-radius:50%;background:#000 center/cover;display:block}
#skbar .sbs.auto i{opacity:.55;border-style:dashed}#skbar .sbs.on i{border-color:#ffd27a;box-shadow:0 0 10px rgba(255,200,100,.6)}#skbar .sbs.on span{color:#ffd27a}
#skbar .sbhint{text-align:center;font-size:12px;color:var(--dim);margin:8px 0 6px}
#skbar .sbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px}
#skbar .sbk{padding:4px 2px;border:1px solid #3a2d1c;border-radius:6px;background:rgba(0,0,0,.25)}#skbar .sbk:active{border-color:#ffd27a}
#skbar .sbk i{width:40px;height:40px;border-radius:6px;background:#000 center/cover;display:block}
#skbar .sbacts{display:flex;gap:6px;justify-content:center;margin-top:10px;flex-wrap:wrap}#skbar .sbacts .btn{padding:5px 10px;font-size:12px}
.tbtn.ed,.tbtn.sw{width:34px;height:34px;display:flex;align-items:center;justify-content:center;font:700 17px sans-serif;color:#f0d8a0;background:radial-gradient(#3a2a18,#120c06)}
.tbtn.ed{right:150px;bottom:124px}.tbtn.sw{right:16px;bottom:148px}`; document.head.appendChild(st); }
// phone pad: pencil and swap buttons
TOUCH.renderPad = wrap(TOUCH.renderPad, function (orig, ...a) { const r = orig.apply(this, a); try { const pad = $('#tpad'); if (pad && !pad.querySelector('.ed')) pad.insertAdjacentHTML('beforeend', `<div class="tbtn ed" data-s="#edit" title="Skill buttons">✎</div><div class="tbtn sw" data-s="#swap" title="Swap skill set">⇄</div>`); } catch (e) { } return r; });
TOUCH.fire = wrap(TOUCH.fire, function (orig, id, repeat, ...a) { if (id === '#edit') { if (!repeat) SKB.open(); return; } if (id === '#swap') { if (!repeat) SKB.swap(); return; } return orig.call(this, id, repeat, ...a); });
// Skills window: a button that opens the editor (phone and PC); PC key X swaps sets
UI.renderSkills = wrap(UI.renderSkills, function (orig, ...a) { const r = orig.apply(this, a); try { const el = $('#pSkill'), h2 = el.querySelector('h2'); if (h2 && !el.querySelector('#skbOpen')) { h2.insertAdjacentHTML('afterend', `<div style="display:flex;gap:6px;justify-content:center;margin-bottom:8px"><button class="btn" id="skbOpen">${SKB.tr('Skill buttons')}</button><button class="btn" id="skbSwap">⇄ ${SKB.tr('Swap set')}</button></div>`); el.querySelector('#skbOpen').onclick = () => SKB.open(); el.querySelector('#skbSwap').onclick = () => SKB.swap(); } } catch (e) { } return r; });
addEventListener('keydown', e => { try { if (e.repeat || inTitle || !G.player || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return; if (e.key === 'x' || e.key === 'X') SKB.swap(); else if (e.key === 'Escape' && !$('#skbar').hidden) { SKB.close(); e.stopPropagation(); } } catch (err) { } }, true);
try { for (const [a, b] of [['Skill buttons', 'Butoane skill'], ['Skill set', 'Setul de skill-uri'], ['Set', 'Setul'], ['Big', 'Mare'], ['Left', 'Stânga'], ['Tap a button above, then the skill it should use.', 'Atinge un buton de sus, apoi skill-ul pe care vrei să-l folosească.'], ['Clear this button', 'Golește butonul'], ['Fill automatically', 'Completează automat'], ['Swap set', 'Schimbă setul']]) LANGX.map.set(a, b); } catch (e) { }
window.__SKB = SKB;
