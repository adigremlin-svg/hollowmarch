// ===================== v77: your summons stay, with life bars =====================
// Grave Call no longer crumbles the oldest skeletons (see castSkill in j9): the squad stays until foes kill it.
// Every ally (skeletons, golem, chanter, sea beasts, mercenary) now carries a small life bar over its head.
const ABAR = {
  geo: null, bgM: null, fgM: null, q: null,
  init() {
    this.geo = new THREE.PlaneGeometry(1, 1); this.q = new THREE.Quaternion();
    const m = c => new THREE.MeshBasicMaterial({ color: c, depthTest: false, depthWrite: false, transparent: true, opacity: 0.9, fog: false });
    this.bgM = m(0x140c08); this.fgM = m(0x4ad86a); this.lowM = m(0xd8a030); this.critM = m(0xd8423a);
  },
  make(a) {
    if (!this.geo) this.init();
    const root = a.mesh, sc = root.scale.y || 1; let top = 1.9;
    try { root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(root); if (isFinite(b.max.y) && b.max.y > 0.5 && b.max.y < 8) top = b.max.y; } catch (e) { }
    const g = new THREE.Group(); g.position.y = (top + 0.3) / sc; g.scale.setScalar(1 / sc);
    const w = a.golem ? 1.1 : a.small ? 0.6 : 0.8, h = 0.09;
    const bg = new THREE.Mesh(this.geo, this.bgM); bg.scale.set(w + 0.06, h + 0.05, 1); bg.renderOrder = 998;
    const fg = new THREE.Mesh(this.geo, this.fgM); fg.scale.set(w, h, 1); fg.position.z = 0.001; fg.renderOrder = 999;
    g.add(bg, fg); root.add(g); a.lbar = { g, fg, w, last: -1 };
  },
  tick() {
    if (!G.summons.length) return; const cq = camera.quaternion;
    for (const a of G.summons) {
      if (!a.mesh || a.puppet) continue;
      if (a.dead) { if (a.lbar) a.lbar.g.visible = false; continue; }
      if (!a.lbar) this.make(a); const B = a.lbar, k = Math.max(0, Math.min(1, a.life / (a.maxLife || 1)));
      // face the camera: undo the parent's rotation
      a.mesh.getWorldQuaternion(this.q).invert().multiply(cq); B.g.quaternion.copy(this.q);
      if (Math.abs(k - B.last) > 0.005) { B.last = k; B.fg.scale.x = Math.max(0.001, B.w * k); B.fg.position.x = -B.w * (1 - k) / 2; B.fg.material = k > 0.5 ? this.fgM : k > 0.25 ? this.lowM : this.critM; }
    }
  },
};
updateSummons = wrap(updateSummons, function (orig, dt) { const r = orig(dt); try { ABAR.tick(); } catch (e) { console.warn('ally bars', e); } return r; });
window.__ABAR = ABAR;
