// ===================== v110: two fingers at once on phones =====================
// Browsers only turn a tap into mousedown/click when it is the only finger on the screen, so while the thumb held the
// joystick a tap on a belt potion (or on Bag, Skills, Map, Menu...) did nothing. Belt slots now drink on touchstart,
// and any other HUD button tapped while another finger is down gets its click directly.
const MTOUCH = { taps: new Map(), synth: new WeakMap(), log: [] };
// belt: drink at the moment of the touch, whatever else is held
{ const belt = document.getElementById('belt');
  if (belt) belt.addEventListener('touchstart', e => {
    let used = false;
    for (const t of e.changedTouches) { const el = t.target && t.target.closest ? t.target.closest('.bslot') : null; if (!el || !G.player) continue; used = true; const i = +el.dataset.b;
      try { if (G.held && BASES[G.held.it.base].slot === 'potion') { const sl = G.player.belt[i]; if (!sl.length || (sl[0].base === G.held.it.base && sl.length < 4)) { sl.push(G.held.it); UI.setHeld(null); AudioSys.play('pickup'); } UI.dirty = true; }
        else { drinkBelt(i); MTOUCH.log.push(i); } el.classList.add('dn'); setTimeout(() => el.classList.remove('dn'), 140); } catch (er) { console.warn('belt touch', er); } }
    if (used) { e.preventDefault(); try { UI.hideTip(); } catch (er) { } }
  }, { passive: false });
}
// other HUD buttons: a quick tap while another finger is down becomes a click
const MT_SEL = 'button, .hb, .tb, #troll, .tbtn.ed, .tbtn.sw, [data-t], .lrow, .btn';
document.addEventListener('touchstart', e => { for (const t of e.changedTouches) { const el = t.target && t.target.closest ? t.target.closest(MT_SEL) : null; if (el && !el.closest('#tpad .tbtn:not(.ed):not(.sw)') && !el.closest('#belt')) MTOUCH.taps.set(t.identifier, { el, x: t.clientX, y: t.clientY, at: performance.now(), others: e.touches.length - 1 }); } }, { capture: true, passive: true });
document.addEventListener('touchmove', e => { for (const t of e.changedTouches) { const s = MTOUCH.taps.get(t.identifier); if (s && Math.hypot(t.clientX - s.x, t.clientY - s.y) > 14) MTOUCH.taps.delete(t.identifier); } }, { capture: true, passive: true });
document.addEventListener('touchend', e => {
  for (const t of e.changedTouches) { const s = MTOUCH.taps.get(t.identifier); MTOUCH.taps.delete(t.identifier); if (!s) continue;
    const multi = s.others > 0 || e.touches.length > 0; if (!multi || performance.now() - s.at > 700 || !s.el.isConnected) continue;
    if (s.el.id === 'troll') continue; // the roll button already reacts on touchstart
    MTOUCH.synth.set(s.el, performance.now()); try { s.el.click(); } catch (er) { } }
}, { capture: true, passive: true });
document.addEventListener('touchcancel', e => { for (const t of e.changedTouches) MTOUCH.taps.delete(t.identifier); }, { capture: true, passive: true });
// if the browser sends its own click as well, keep only one
document.addEventListener('click', e => { if (!e.isTrusted) return; const el = e.target && e.target.closest ? e.target.closest(MT_SEL) : null; const t = el && MTOUCH.synth.get(el); if (t && performance.now() - t < 600) { e.stopImmediatePropagation(); e.preventDefault(); MTOUCH.synth.delete(el); } }, true);
{ const st = document.createElement('style'); st.textContent = `.bslot.dn{filter:brightness(1.6);transform:scale(.94)}`; document.head.appendChild(st); }
window.__MT = MTOUCH;
