// ---- v93: anticipated problems on phones and PCs, each with a fix.
const GUARD = { simErr: 0, simBad: 0, saveWarn: 0, lost: false };
const gtr = s => { try { return LANGX.tr(s); } catch (e) { return s; } };
// 1. One frame that throws no longer freezes the picture: the error is logged and the next frame runs normally.
simStep = wrap(simStep, function (orig, dt) {
  try { const r = orig(dt); GUARD.simBad = 0; return r; }
  catch (e) { GUARD.simErr++; GUARD.simBad++; try { ERRLOG.add('frame: ' + e.message, e.stack); } catch (er) { }
    if (GUARD.simBad === 180) { try { saveGame(); } catch (er) { } GUARD.banner(gtr('Something went wrong. Your game is saved.'), gtr('Reload'), () => location.reload()); } }
});
// 2. Graphics lost (phones do this after a call, a long background or low memory): save, wait, then restore or offer a reload.
GUARD.banner = function (msg, btn, fn) {
  let b = $('#guardBar'); if (!b) { b = document.createElement('div'); b.id = 'guardBar'; document.body.appendChild(b); }
  b.innerHTML = `<span>${esc(msg)}</span>${btn ? `<button class="btn">${esc(btn)}</button>` : ''}`; b.hidden = false;
  const k = b.querySelector('button'); if (k) k.onclick = () => { b.hidden = true; fn && fn(); };
};
GUARD.unbanner = () => { const b = $('#guardBar'); if (b) b.hidden = true; };
GUARD.hookGL = function () {
  const cv = renderer && renderer.domElement; if (!cv || cv._guard) return; cv._guard = true;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); GUARD.lost = true; try { if (G.player && !inTitle) saveGame(); } catch (er) { }
    GUARD.banner(gtr('Graphics paused by the phone. Restoring…'));
    setTimeout(() => { if (GUARD.lost) GUARD.banner(gtr('The graphics did not come back. Your game is saved.'), gtr('Reload'), () => location.reload()); }, 4000); }, false);
  cv.addEventListener('webglcontextrestored', () => { GUARD.lost = false; GUARD.unbanner(); try { GFX && GFX.frame; } catch (e) { } }, false);
};
// 3. Saving: if the browser storage is full, make room (old logs, caches) and try again; warn once if it still fails.
saveGame = wrap(saveGame, function (orig, ...a) {
  const r = orig(...a);
  try { if (!G.player || inTitle || G.player.hcDead) return r; const want = hotData && hotData.save; if (!want || lsGet(SAVE_KEY) === want) return r;
    for (const k of ['hollowmarch_errlog', 'hollowmarch_riftboard', 'hollowmarch_board_cache', 'hollowmarch_ladder_cache']) lsDel(k);
    if (!lsSet(SAVE_KEY, want) && G.time - GUARD.saveWarn > 120) { GUARD.saveWarn = G.time || 1; toast(gtr('The phone storage is full, so the game could not save here. Sign in with Google to keep a cloud save.'), '#d2423a'); }
  } catch (e) { }
  return r;
});
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(ok => { if (!ok) navigator.storage.persist().catch(() => { }); }).catch(() => { }); } catch (e) { }
// 4. Back from the background: sound resumes, a stuck joystick or held button is released, the screen size is rechecked.
GUARD.wake = function () {
  try { if (AudioSys.ctx && AudioSys.ctx.state !== 'running') AudioSys.ctx.resume().catch(() => { }); } catch (e) { }
  try { dispatchEvent(new Event('resize')); } catch (e) { }
};
GUARD.release = function () {
  try { if (TOUCH.joy) { TOUCH.joy = null; const j = $('#tjoy'); if (j && j.firstChild) j.firstChild.style.transform = ''; } const p = G.player; if (p && p.cmd && p.cmd.joy) p.cmd = null; for (const k in TOUCH.held) delete TOUCH.held[k]; } catch (e) { }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) { GUARD.release(); try { if (G.player && !inTitle) saveGame(); } catch (e) { } } else setTimeout(GUARD.wake, 200); });
addEventListener('blur', GUARD.release); addEventListener('pageshow', () => setTimeout(GUARD.wake, 200));
for (const t of ['touchend', 'mousedown', 'keydown']) addEventListener(t, () => { try { if (AudioSys.ctx && AudioSys.ctx.state === 'suspended') AudioSys.ctx.resume().catch(() => { }); } catch (e) { } }, { capture: true, passive: true });
// phones report the old size right after turning; check again a moment later
addEventListener('orientationchange', () => { for (const ms of [150, 500, 1000]) setTimeout(() => { try { dispatchEvent(new Event('resize')); } catch (e) { } }, ms); });
try { if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (!document.activeElement || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) dispatchEvent(new Event('resize')); }); } catch (e) { }
// 5. Phone gestures that break play: pinch or double-tap zoom, pull-to-refresh, the long-press menu, text selection.
document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
document.addEventListener('dblclick', e => { if (!e.target.closest || !e.target.closest('input,textarea,select')) e.preventDefault(); }, { passive: false });
document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1 && !(e.target.closest && e.target.closest('.panel,#menu,.party-modal'))) e.preventDefault(); }, { passive: false });
{ const st = document.createElement('style'); st.textContent = `html,body{overscroll-behavior:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}
input,textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
#guardBar{position:fixed;left:50%;top:calc(46px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:200;display:flex;gap:10px;align-items:center;max-width:calc(100% - 24px);background:rgba(20,8,6,.95);border:1px solid #a0402a;border-radius:6px;padding:8px 12px;font:600 15px 'Alegreya Sans',sans-serif;color:#ffd8c0;box-shadow:0 6px 20px rgba(0,0,0,.7)}
#guardBar .btn{padding:6px 12px;white-space:nowrap}`; document.head.appendChild(st); }
// 6. Internet drops: say so once, the game keeps going offline and the cloud save catches up later.
addEventListener('offline', () => { try { if (G.player && !inTitle) toast(gtr('No internet. You keep playing; the cloud save will catch up.'), '#d2a24a'); } catch (e) { } });
addEventListener('online', () => { try { if (G.player && !inTitle) toast(gtr('Back online.'), '#9be39d'); } catch (e) { } });
// 7. A hero stuck "busy" (the timer that should count down did not move) is freed after 3 seconds.
simStep = wrap(simStep, function (orig, dt) { const r = orig(dt); const p = G.player; try { if (p && !p.dead && p.busy > 0 && p.busy === p._lastBusy && !G.paused) { p._busyT = (p._busyT || 0) + dt; if (p._busyT > 3) { p.busy = 0; p.spin = null; p._busyT = 0; if (p.anim) p.anim.state = 'idle'; } } else if (p) p._busyT = 0; if (p) p._lastBusy = p.busy; } catch (e) { } return r; });
boot = wrap(boot, async function (orig, data) { const r = await orig(data); try { GUARD.hookGL(); } catch (e) { } return r; });
try { for (const [a, b] of [['Something went wrong. Your game is saved.', 'Ceva n-a mers bine. Jocul tău e salvat.'], ['Reload', 'Reîncarcă'], ['Graphics paused by the phone. Restoring…', 'Telefonul a oprit grafica. Se reface…'], ['The graphics did not come back. Your game is saved.', 'Grafica nu a revenit. Jocul tău e salvat.'], ['The phone storage is full, so the game could not save here. Sign in with Google to keep a cloud save.', 'Memoria telefonului e plină, jocul nu s-a putut salva aici. Conectează-te cu Google ca să ai salvarea în cloud.'], ['No internet. You keep playing; the cloud save will catch up.', 'Fără internet. Joci mai departe; salvarea în cloud se face când revine.'], ['Back online.', 'Internetul a revenit.']]) LANGX.map.set(a, b); } catch (e) { }
window.__GUARD = GUARD;
