// ===================== v123: calmer run cycle, item sheet closes on any tap outside it =====================
// v123: ~2.8 steps a second (was ~4); v124: Adrian wants a much slower, real-run look: ~1.9 steps a second at normal speed,
// a little faster with speed boosts, never above 0.78x the clip
KK.anim = wrap(KK.anim, function (orig, rig, st, dt) {
  orig.call(this, rig, st, dt);
  if (!rig || !st || st.dead || rig.cur !== 'Running_A') return;
  const a = rig.act && rig.act.Running_A; if (!a) return;
  const sp = st.speed || 3, f = Math.sqrt(sp / 6.2);
  if (rig.mm && a.getClip().name === 'Run') a.timeScale = clamp(0.6 * f * (1.9 / (rig.C.h || 1.9)), 0.42, 0.78);
  else if (!rig.mm) a.timeScale = clamp(0.6 * f, 0.4, 0.78);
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
