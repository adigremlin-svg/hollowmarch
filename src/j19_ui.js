// ===================== v10: clearer windows (one per side, sized to fit, framed), tap outside closes them all =====================
const PANEL_R = ['inv', 'skill'], PANEL_L = ['char', 'quest', 'stash', 'vendor', 'dialog', 'way', 'help', 'cube'];
function anyPanel() { return Object.keys(UI.open_).some(k => UI.open_[k]); }
function syncScrim() { document.body.classList.toggle('panels', anyPanel()); }
UI.open = wrap(UI.open, function (orig, k, keep) {
  // never stack two windows on the same side of the screen
  const side = PANEL_R.includes(k) ? PANEL_R : PANEL_L.includes(k) ? PANEL_L : null;
  if (side) side.forEach(o => { if (o !== k && this.open_[o]) this.close(o); });
  const r = orig.call(this, k, keep); syncScrim(); return r;
});
UI.close = wrap(UI.close, function (orig, k) { const r = orig.call(this, k); syncScrim(); return r; });
// a tap or click on the game world while windows are open just closes them (carrying an item still drops it)
function outsideTap(e) {
  if (typeof renderer === 'undefined' || !renderer || e.target !== renderer.domElement) return;
  if (inTitle || G.paused || !G.player || G.held || !anyPanel()) return;
  if (e.type === 'touchstart' && e.touches.length > 1) return;
  e.preventDefault(); e.stopImmediatePropagation(); UI.closeAll(); UI.hideTip(); $('#skpick').hidden = true; syncScrim(); AudioSys.play('click', 0.6);
}
addEventListener('touchstart', outsideTap, { capture: true, passive: false });
addEventListener('mousedown', outsideTap, { capture: true });
{ const s = document.createElement('div'); s.id = 'scrim'; const app = $('#app'), first = $('#pChar'); app.insertBefore(s, first); }
// ---- v11: every window fits the screen whole, no scrolling: flow long windows into columns, then scale to fit ----
const PANEL_GAP = 16;
function panelArea(el) {
  const right = el.classList.contains('right'), stacked = !ROT && VW() <= 700, touch = document.body.classList.contains('touch');
  const other = (right ? PANEL_L : PANEL_R).some(k => UI.open_[k]);
  const cs = getComputedStyle(el), top = stacked && right ? 8 : parseFloat(cs.top) || 8;
  let bottom = VH() - 8;
  if (!touch) { const h = $('#hud'); if (h && !h.hidden) { const hr = vrect($('#hudart') || h), x0 = right ? VW() - 360 : 0, x1 = right ? VW() : 360; if (hr.left < x1 && hr.right > x0) bottom = Math.min(bottom, hr.top + 8); } }
  if (stacked) { const hh = touch ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hudh')) || 150) : 150; return { w: VW() - 16, h: other ? (VH() - hh) / 2 - 12 : VH() - hh - 20, top, stacked }; }
  return { w: other ? VW() / 2 - 18 : VW() - 24, h: bottom - top, top };
}
function fitPanel(el) {
  const s = el.style; s.transform = ''; s.columnCount = ''; s.width = ''; el.classList.remove('cols');
  s.setProperty('max-height', 'none', 'important'); s.setProperty('overflow', 'visible', 'important');
  const A = panelArea(el), w0 = el.offsetWidth, h0 = el.offsetHeight; if (!w0 || !h0) return;
  let best = { n: 1, k: Math.min(1, A.h / h0, A.w / w0) };
  if (best.k < 1 && !A.stacked) {
    const cw = w0 - 28; // content column width (padding + border)
    for (let n = 2; n <= 4; n++) {
      const W = n * cw + (n - 1) * PANEL_GAP + 28; if (W * 0.5 > A.w) break;
      el.classList.add('cols'); s.columnCount = n; s.width = W + 'px';
      const k = Math.min(1, A.h / el.offsetHeight, A.w / el.offsetWidth); if (k > best.k + 0.02) best = { n, k }; if (k >= 1) break;
    }
    if (best.n === 1) { el.classList.remove('cols'); s.columnCount = ''; s.width = ''; } else { s.columnCount = best.n; s.width = (best.n * cw + (best.n - 1) * PANEL_GAP + 28) + 'px'; el.classList.add('cols'); }
  }
  const k = best.k; el.dataset.k = k.toFixed(3);
  if (k < 0.999) { s.transformOrigin = A.stacked && el.classList.contains('right') ? 'bottom center' : el.classList.contains('right') ? 'top right' : 'top left'; s.transform = `scale(${k})`; }
}
let fitQueued = false;
function fitPanels() { fitQueued = false; for (const k of [...PANEL_L, ...PANEL_R]) { if (!UI.open_[k]) continue; const el = UI.panelEl(k); if (el && !el.hidden) try { fitPanel(el); } catch (e) { } } }
function queueFit() { if (fitQueued) return; fitQueued = true; requestAnimationFrame(fitPanels); }
UI.open = wrap(UI.open, function (orig, ...a) { const r = orig.apply(this, a); fitPanels(); return r; });
UI.close = wrap(UI.close, function (orig, ...a) { const r = orig.apply(this, a); queueFit(); return r; });
addEventListener('resize', queueFit);
{ const mo = new MutationObserver(queueFit); for (const el of document.querySelectorAll('.panel')) mo.observe(el, { childList: true, subtree: true, characterData: true }); }
// ---- v12: icon buttons, a menu that always fits with Resume on top, visible toggles ----
const iconMask = n => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${UI_ICONS[n] || ''}</svg>`)}")`;
{
  const R = (sel, n) => `${sel}::before{-webkit-mask-image:${iconMask(n)};mask-image:${iconMask(n)}}`;
  const css = [R('#bRun', 'run'), R('#bRun.off', 'walk'), R('#bAudio', 'speaker'), R('#bAudio.off', 'speaker-off'), R('#bMenu', 'hamburger-menu'),
    R('#ttop [data-t=labels]', 'swap-bag'), R('#ttop [data-t=portal]', 'magic-portal'), R('#ttop [data-t=swap]', 'switch-weapon'), R('#ttop [data-t=pet]', 'cat'), R('#ttop [data-t=map]', 'treasure-map'),
    R('.hb[data-p=char]', 'visored-helm'), R('.hb[data-p=inv]', 'knapsack'), R('.hb[data-p=skill]', 'spell-book'), R('.hb[data-p=quest]', 'scroll-unfurled'), R('.hb[data-p=map]', 'treasure-map'), R('.hb[data-p=help]', 'help'),
    R('#mResume', 'play-button'), R('#mSave', 'save'), R('#mQuit', 'exit-door'), R('#mNew', 'skull-crossed-bones'), R('#mX', 'play-button')].join('\n');
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
}
// state icons follow the button text the game already sets (Run/Walk, Sound on/off)
function syncBtnStates() { const r = $('#bRun'), a = $('#bAudio'); if (r) r.classList.toggle('off', /walk/i.test(r.textContent)); if (a) a.classList.toggle('off', /off/i.test(a.textContent)); }
{ const mo = new MutationObserver(syncBtnStates); for (const id of ['#bRun', '#bAudio']) { const e = $(id); if (e) mo.observe(e, { childList: true, characterData: true, subtree: true }); } syncBtnStates(); }

// the pause menu: header with Resume always visible, settings grouped into columns, scaled to fit any screen
function menuResume() { $('#menu').hidden = true; G.paused = false; }
function buildMenuLayout() {
  const box = $('#menu .box'); if (!box || box.dataset.v12) return; box.dataset.v12 = 1;
  const h2 = box.querySelector('h2'), grab = id => { const e = $('#' + id); return e ? (e.closest('.vol') || e) : null; };
  const head = document.createElement('div'); head.className = 'mhead'; head.appendChild(h2);
  const x = document.createElement('button'); x.className = 'mx'; x.id = 'mX'; x.title = 'Resume'; x.textContent = '×'; x.onclick = menuResume; head.appendChild(x);
  const acts = document.createElement('div'); acts.className = 'macts'; for (const id of ['mResume', 'mSave', 'mQuit']) acts.appendChild($('#' + id));
  const sec = (title, ids) => { const s = document.createElement('div'); s.className = 'msec'; s.innerHTML = `<h3>${title}</h3>`; for (const id of ids) { const e = grab(id); if (e) s.appendChild(e); } return s; };
  const display = sec('Display', ['gfxSel', 'fpsChk', 'rotChk', 'glbChk', 'giChk']);
  const play = sec('Gameplay', ['lootSel', 'manaChk']); [...$('#gfxRow').children].forEach(e => play.appendChild(e)); // anything else added later (pet coats)
  const sound = sec('Sound', ['vMaster', 'vMusic', 'vSfx', 'recChk', 'bmusChk', 'mPack', 'mPackClear', 'packIn', 'packMsg']);
  const grid = document.createElement('div'); grid.className = 'mgrid'; grid.append(display, play, sound);
  const foot = document.createElement('div'); foot.className = 'mfoot'; for (const id of ['mNew', 'mConfirm']) foot.appendChild($('#' + id));
  const rest = [...box.children]; box.innerHTML = ''; box.append(head, acts, grid, foot); rest.forEach(e => { if (e.id === 'gfxRow') { e.hidden = true; box.appendChild(e); } else if (e.tagName !== 'H2') play.appendChild(e); });
  $('#menu').addEventListener('mousedown', e => { if (e.target.id === 'menu') menuResume(); });
  $('#menu').addEventListener('touchstart', e => { if (e.target.id === 'menu') { e.preventDefault(); menuResume(); } }, { passive: false });
}
function fitMenu() {
  const m = $('#menu'), box = m && m.querySelector('.box'); if (!box || m.hidden) return; box.style.transform = '';
  const k = Math.min(1, (VH() - 12) / box.offsetHeight, (VW() - 12) / box.offsetWidth); if (k < 0.999) box.style.transform = `scale(${k})`;
}
{ const m = $('#menu'); if (m) new MutationObserver(() => requestAnimationFrame(fitMenu)).observe(m, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true }); addEventListener('resize', () => requestAnimationFrame(fitMenu)); }
boot = wrap(boot, async function (orig, data) { const r = await orig(data); try { buildMenuLayout(); } catch (e) { console.warn('menu layout', e); } return r; });
