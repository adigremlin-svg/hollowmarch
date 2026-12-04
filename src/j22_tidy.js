// v17: a cleaner screen. Always run, one weapon set, sound and loot names live in the menu, portals only from the inventory.
G.run = true; G.runPref = true;
{ const st = document.createElement('style'); st.textContent = '#bRun,#bAudio,#stam,#ttop,#tpad .pot{display:none!important}#bMap.on{border-color:var(--gold);color:var(--gold)}' + `#bMap::before{-webkit-mask-image:${iconMask('treasure-map')};mask-image:${iconMask('treasure-map')}}`; document.head.appendChild(st); }
// v18: Map sits next to Menu, the pet is always with you
{ const m = $('#bMenu'); if (m && !$('#bMap')) { const b = document.createElement('button'); b.className = 'tb'; b.id = 'bMap'; b.title = 'Map (Tab)'; b.textContent = 'Map'; m.before(b);
  b.onclick = () => { if (!G.player) return; AudioSys.play('click'); G.mapOn = !G.mapOn; }; } }
togglePet = function () { const p = G.player; if (!p) return; p.petOn = true; if (!G.pet) spawnPet(); };
function tidyMenu() {
  const secs = [...document.querySelectorAll('#menu .msec')], find = t => secs.find(s => s.querySelector('h3')?.textContent === t);
  const play = find('Gameplay'), sound = find('Sound');
  if (play && !$('#labelsChk')) { const l = document.createElement('label'); l.className = 'vol'; l.innerHTML = `<input type="checkbox" id="labelsChk"${G.keepLabels ? ' checked' : ''} style="flex:0">Always show loot names`; play.insertBefore(l, play.children[1] || null);
    l.querySelector('input').onchange = e => { G.keepLabels = e.target.checked; lsSet('hollowmarch_labels', G.keepLabels ? '1' : '0'); }; }
  if (sound && !$('#soundChk')) { const l = document.createElement('label'); l.className = 'vol'; l.innerHTML = `<input type="checkbox" id="soundChk"${AudioSys.enabled !== false ? ' checked' : ''} style="flex:0">Sound`; sound.insertBefore(l, sound.children[1] || null); for (const id of ['bmusChk', 'recChk']) { const e = $('#' + id)?.closest('.vol'); if (e) l.after(e); }
    l.querySelector('input').onchange = e => { if (!!AudioSys.enabled !== e.target.checked) $('#bAudio').click(); e.target.checked = AudioSys.enabled !== false; }; }
}
function dropSwapSet(p) {
  if (!p || !p.swap) return; const left = [];
  for (const k of ['rh', 'lh']) { const it = p.swap[k]; if (!it) continue; if (!p.inv.autoAdd(it) && !p.stash.autoAdd(it)) left.push(it); }
  p.swap = { rh: null, lh: null }; p.swapSet = 0;
  for (const it of left) spawnLoot(it, p.x, p.z, 0, 1);
}
boot = wrap(boot, async function (orig, data) {
  const r = await orig(data); G.run = true; G.runPref = true;
  try { G.keepLabels = lsGet('hollowmarch_labels') === '1'; } catch (e) {}
  try { tidyMenu(); } catch (e) { console.warn('tidy menu', e); }
  return r;
});
beginGame = wrap(beginGame, function (orig, p) {
  if (p) p.petOn = true; const r = orig(p); G.run = true; G.runPref = true;
  try { if (p && p.swap && (p.swap.rh || p.swap.lh)) { dropSwapSet(p); UI.dirty = true; toast('Your spare weapon set was moved to your pack.'); } } catch (e) { console.warn('swap', e); }
  return r;
});
{ const m = $('#menu'); if (m) new MutationObserver(() => { if (!m.hidden) { const a = $('#soundChk'), b = $('#labelsChk'); if (a) a.checked = AudioSys.enabled !== false; if (b) b.checked = !!G.keepLabels; } }).observe(m, { attributes: true, attributeFilter: ['hidden'] }); }

{ let last; const tick = () => { const b = $('#bMap'); if (b && last !== !!G.mapOn) { last = !!G.mapOn; b.classList.toggle('on', last); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
// v20: full screen from the first tap or click (browsers only allow it after a user gesture), on phone and PC
let FS_PREF = lsGet('hollowmarch_fs') !== '0', fsAuto = true;
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function goFull() {
  if (!FS_PREF || fsEl() || (navigator.userActivation && !navigator.userActivation.isActive)) return; const el = document.documentElement, fn = el.requestFullscreen || el.webkitRequestFullscreen; if (!fn) return;
  try { const pr = fn.call(el, { navigationUI: 'hide' }); const lock = () => { if (TOUCH.on && ROTPREF) try { const q = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (q && q.catch) q.catch(() => { }); } catch (e) { } };
    if (pr && pr.then) pr.then(lock).catch(() => { }); else lock(); } catch (e) { }
}
tryLandscape = function () { goFull(); };
for (const ev of ['click', 'keydown']) addEventListener(ev, e => { if (!fsAuto || (e.key && e.key === 'Escape')) return; if (e.target && e.target.closest && e.target.closest('#gbar,[data-nofs],input,textarea,select,#pWorld,#pTrade')) return; goFull(); }, { capture: true, passive: true });
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { if (fsEl()) fsAuto = false; const c = $('#fsChk'); if (c) c.checked = !!fsEl() || FS_PREF; });
boot = wrap(boot, async function (orig, data) { const r = await orig(data);
  try { const sec = [...document.querySelectorAll('#menu .msec')].find(s => s.querySelector('h3')?.textContent === 'Display');
    if (sec && !$('#fsChk')) { const l = document.createElement('label'); l.className = 'vol'; l.innerHTML = `<input type="checkbox" id="fsChk"${FS_PREF ? ' checked' : ''} style="flex:0">Full screen`; sec.insertBefore(l, sec.children[1] || null);
      l.querySelector('input').onchange = e => { FS_PREF = e.target.checked; lsSet('hollowmarch_fs', FS_PREF ? '1' : '0'); if (FS_PREF) goFull(); else if (fsEl()) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (er) { } } }; } } catch (e) { console.warn('fs menu', e); }
  return r; });
