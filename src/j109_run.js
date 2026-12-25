// ===================== v134: a human run cycle for the heroes =====================
// The Meshy run clip had short, stiff steps, so at the hero's speed the feet either blurred or skated. This takes a
// Mixamo run cycle (RUN_SRC, bone world rotations per frame) and retargets it at load onto each hero's own rig
// (same mixamorig bone names, both bound in a T-pose): world-space rotation deltas from the T-pose, hips bob scaled
// by hip height. Thigh swing is widened a little (RUN103.AMP) so the stride suits the hero's speed at a calm cadence.
const RUN103 = {
  KEYS: ['warden', 'emberwitch', 'bonebinder', 'tidecaller', 'merc_archer'],
  AMP: 1.35,
  build(tpl) {
    const T = THREE, S = RUN_SRC, sc = tpl.scene;
    const bones = S.bones.map(n => sc.getObjectByName('mixamorig' + n)); if (bones.some(b => !b)) return null;
    sc.updateMatrixWorld(true);
    const Wt0 = bones.map(b => b.getWorldQuaternion(new T.Quaternion())), hip0 = bones[0].getWorldPosition(new T.Vector3());
    const lx = bones[S.bones.indexOf('LeftUpLeg')].getWorldPosition(new T.Vector3()).x - hip0.x;
    const flip = new T.Quaternion(); if (Math.sign(lx) !== Math.sign(S.leftX)) flip.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI);
    const flipI = flip.clone().invert(), Ws0I = S.rest.q.map(a => new T.Quaternion().fromArray(a).invert());
    const hipH = hip0.y - (tpl.minY || 0), ratio = hipH / S.legLen;
    const par = bones.map(b => bones.indexOf(b.parent)), parW0 = bones.map(b => b.parent.getWorldQuaternion(new T.Quaternion()));
    const hp = bones[0].parent; hp.updateMatrixWorld(true); const hpInv = hp.matrixWorld.clone().invert();
    const N = S.frames.length, times = [], qv = bones.map(() => []), pv = [];
    let mx = 0, mz = 0; for (const f of S.frames) { mx += f.hip[0] / N; mz += f.hip[2] / N; }
    const D = new T.Quaternion(), W = bones.map(() => new T.Quaternion()), L = new T.Quaternion(), v = new T.Vector3();
    for (let fi = 0; fi <= N; fi++) {
      const f = S.frames[fi % N]; times.push(fi / N * S.dur);
      for (let i = 0; i < bones.length; i++) {
        D.fromArray(f.q[i]).multiply(Ws0I[i]); D.premultiply(flip).multiply(flipI);
        W[i].copy(D).multiply(Wt0[i]);
        const pw = par[i] >= 0 ? W[par[i]] : parW0[i]; L.copy(pw).invert().multiply(W[i]);
        qv[i].push(L.x, L.y, L.z, L.w);
      }
      v.set((f.hip[0] - mx) * ratio, (f.hip[1] - S.rest.hip[1]) * ratio, (f.hip[2] - mz) * ratio).applyQuaternion(flip).add(hip0).applyMatrix4(hpInv);
      pv.push(v.x, v.y, v.z);
    }
    const tracks = bones.map((b, i) => new T.QuaternionKeyframeTrack(b.name + '.quaternion', times, qv[i]));
    tracks.push(new T.VectorKeyframeTrack(bones[0].name + '.position', times, pv));
    const clip = new T.AnimationClip('Run', S.dur, tracks); clip.userData_damped = true; clip.run103 = { hipH };
    if (this.AMP !== 1) for (const t of clip.tracks) if (/UpLeg\.quaternion$/.test(t.name)) {
      const a = t.values, n = a.length / 4, m = new T.Quaternion(), q = new T.Quaternion(); let x = 0, y = 0, z = 0, w = 0;
      for (let i = 0; i < n; i++) { x += a[i * 4]; y += a[i * 4 + 1]; z += a[i * 4 + 2]; w += a[i * 4 + 3]; } m.set(x, y, z, w).normalize();
      for (let i = 0; i < n; i++) { q.fromArray(a, i * 4); m.clone().slerp(q, this.AMP).toArray(a, i * 4); }
    }
    return clip;
  },
  install() {
    for (const k of this.KEYS) { const tpl = MM.tpl['mm_' + k]; if (!tpl) continue;
      try { const c = this.build(tpl); if (c) tpl.clips.Run = c; } catch (e) { console.warn('run103', k, e); } }
  },
};
MM.install = wrap(MM.install, function (orig, ...a) { try { RUN103.install(); } catch (e) { console.warn('run103', e); } return orig.apply(this, a); });
window.__RUN103 = RUN103;
UI.renderHelp = wrap(UI.renderHelp, function (orig) { orig.call(this); const h = $('#help'); if (h && !h.dataset.credrun) { h.dataset.credrun = 1; h.insertAdjacentHTML('beforeend', ' Hero run cycle: <b>Mixamo</b> (Adobe), retargeted.'); } });
