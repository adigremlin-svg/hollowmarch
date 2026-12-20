// ===================== v123: calmer run cycle, item sheet closes on any tap outside it =====================
// the hero ran at ~4 steps a second (Run clip sped up to the move speed); now ~2.8 steps a second at normal speed,
// a little faster with speed boosts, never above 1.15x the clip
KK.anim = wrap(KK.anim, function (orig, rig, st, dt) {
  orig.call(this, rig, st, dt);
  if (!rig || !st || st.dead || rig.cur !== 'Running_A') return;
  const a = rig.act && rig.act.Running_A; if (!a) return;
  const sp = st.speed || 3, f = Math.sqrt(sp / 6.2);
  if (rig.mm && a.getClip().name === 'Run') a.timeScale = clamp(0.9 * f * (1.9 / (rig.C.h || 1.9)), 0.55, 1.15);
  else if (!rig.mm) a.timeScale = clamp(0.85 * f, 0.5, 1.1);
});
window.__RUNTS = rig => { const a = rig && rig.act && rig.act[rig.cur]; return a ? a.timeScale : null; };

// item sheet (touch): a tap anywhere outside it closes it, closing a window closes it too,
// and the action buttons stay pinned at the bottom so Close never needs scrolling
function sheetOutside(e) {
  const el = $('#tsheet'); if (!el || el.hidden || el.contains(e.target)) return;
  TOUCH.hideSheet();
}
addEventListener('pointerdown', sheetOutside, { capture: true });
addEventListener('touchstart', sheetOutside, { capture: true, passive: true });
UI.close = wrap(UI.close, function (orig, k) { const r = orig.call(this, k); TOUCH.hideSheet(); return r; });
document.head.insertAdjacentHTML('beforeend', `<style>
#tsheet .acts{position:sticky;bottom:-10px;margin:10px -10px -10px;padding:8px 10px 10px;background:rgba(8,6,4,.98);border-top:1px solid var(--edge)}
</style>`);
