// ===================== v123: calmer run cycle, item sheet closes on any tap outside it =====================
// v123: ~2.8 steps a second (was ~4); v124 ~1.9; v125 ~1.55 steps a second at normal speed,
// a little faster with speed boosts, never above 0.66x the clip
// v127 fix: this has to be set BEFORE the mixer advances (j27 KK.anim), otherwise j27's speed/5.2 (~1.2x) was what
// actually played and v123-v125's slower cadence never reached the screen
KK.runTs = function (rig, st, a) {
  if (!rig || rig.cur !== 'Running_A' || !(rig.C && (rig.C.hero || rig.C.merc))) return 0;
  const sp = st.speed || 3, f = Math.sqrt(sp / 6.2);
  if (a.getClip().run103) return clamp(1.1 * f, 0.8, 1.25); // v134 human run (j109): ~3.1 steps a second, long stride
  if (rig.mm && a.getClip().name === 'Run') return clamp(0.5 * f * (1.9 / (rig.C.h || 1.9)), 0.36, 0.66);
  if (!rig.mm) return clamp(0.5 * f, 0.36, 0.66);
  return 0;
};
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

// v125: Adrian finds the stride too wide: the run clip's legs swing less (thigh/knee/foot keys pulled 45% toward
// their average pose), arms a little less, the body bobs less. Done once per Run clip, in place, before any rig plays it.
const RUNDAMP = { leg: 0.33, arm: 0.6, bob: 0.4 }; // v129: Adrian wants an even shorter stride (was 0.55 / 0.75 / 0.5)
function dampRunClip(clip) {
  if (!clip || clip.userData_damped) return clip; clip.userData_damped = true;
  const T = THREE, m = new T.Quaternion(), q = new T.Quaternion();
  for (const t of clip.tracks) {
    const leg = /(UpLeg|Leg|Foot|ToeBase|Toe)\.quaternion$/i.test(t.name), arm = /(Arm|ForeArm)\.quaternion$/i.test(t.name) && !/Hand/.test(t.name);
    if (leg || arm) {
      const v = t.values, n = v.length / 4; if (n < 2) continue; let x = 0, y = 0, z = 0, w = 0;
      for (let i = 0; i < n; i++) { const s = (v[i * 4] * v[0] + v[i * 4 + 1] * v[1] + v[i * 4 + 2] * v[2] + v[i * 4 + 3] * v[3]) < 0 ? -1 : 1; x += s * v[i * 4]; y += s * v[i * 4 + 1]; z += s * v[i * 4 + 2]; w += s * v[i * 4 + 3]; }
      m.set(x, y, z, w).normalize(); const k = leg ? RUNDAMP.leg : RUNDAMP.arm;
      for (let i = 0; i < n; i++) { q.fromArray(v, i * 4); const r = m.clone().slerp(q, k); r.toArray(v, i * 4); }
    } else if (/Hips\.position$/i.test(t.name)) {
      const v = t.values, n = v.length / 3; let my = 0; for (let i = 0; i < n; i++) my += v[i * 3 + 1]; my /= n;
      for (let i = 0; i < n; i++) v[i * 3 + 1] = my + (v[i * 3 + 1] - my) * RUNDAMP.bob;
    }
  }
  return clip;
}
MM.clip = wrap(MM.clip, function (orig, src, name) { const c = orig.call(this, src, name); if (c && name === 'Running_A' && c.name === 'Run') dampRunClip(c); return c; });
