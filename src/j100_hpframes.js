// ===================== v121: ornate frames around the monster life bars =====================
// Two frames modelled and rendered in Blender (v141): dark iron with gold trim for ordinary monsters, horned skulls and
// spikes for champions, uniques, warband chiefs and bosses. The frame is a picture; the red fill under it is still the
// code-drawn bar from v78 (j74_monbars), so it drains with every hit. The frame is cut in five strips (two end caps,
// the middle ornament and two plain stretches between them), so a bar of any width keeps its caps and ornament
// undistorted; only the plain iron between them stretches.
const HPF = {
  // sizes in pixels of the cleaned source picture: hole = the empty inside, cols = where the five strips meet
  F: {
    gold: { W: 1468, H: 373, l: 159, t: 128, r: 1308, b: 243, cols: [300, 565, 900, 1170] },
    skull: { W: 1334, H: 371, l: 217, t: 156, r: 1116, b: 224, cols: [300, 465, 870, 1040] },
  },
  mats: {}, grad: null, on: (() => { try { return localStorage.getItem('hollowmarch_hpframes') !== '0'; } catch (e) { return true; } })(),
  mat(k) {
    if (this.mats[k]) return this.mats[k];
    const img = new Image(); img.src = GOTHIC_DATA['f_' + k]; const tx = new THREE.Texture(img); img.onload = () => { tx.needsUpdate = true; };
    tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter;
    return this.mats[k] = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, alphaTest: 0.02 });
  },
  // a light-to-dark vertical shade for the fill, so the red reads as a glassy bar rather than a flat strip
  shade() {
    if (this.grad) return; const c = document.createElement('canvas'); c.width = 2; c.height = 32; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#e8e8e8'); g.addColorStop(0.6, '#b0b0b0'); g.addColorStop(1, '#6a6a6a');
    x.fillStyle = g; x.fillRect(0, 0, 2, 32); this.grad = new THREE.CanvasTexture(c); this.grad.colorSpace = THREE.SRGBColorSpace;
    for (const k of ['red', 'champ', 'uniq']) { const M = MBAR.mats[k]; if (M) { M.map = this.grad; M.opacity = 1; M.toneMapped = false; M.needsUpdate = true; } }
    if (MBAR.mats.bg) { MBAR.mats.bg.color.set(0x0a0504); MBAR.mats.bg.opacity = 0.95; }
  },
  // the frame mesh for a hole of w x h world units, centred on the hole
  geo(F, w, h) {
    const [c1, c2, c3, c4] = F.cols; let s = h / (F.b - F.t);
    const fixed = (c1 - F.l) + (c3 - c2) + (F.r - c4); let st = w / s - fixed;
    if (st < 0) { s = w / fixed; st = 0; }   // too narrow for the ornaments: shrink the whole frame instead
    const xs = [0, c1, c2, c3, c4, F.W], nx = [0, c1, c1 + st / 2, c1 + st / 2 + (c3 - c2), c1 + st + (c3 - c2), 0]; nx[5] = nx[4] + (F.W - c4);
    const hr = nx[4] + (F.r - c4), cx = (F.l + hr) / 2, cy = (F.t + F.b) / 2;
    const pos = [], uv = [], idx = [];
    for (let i = 0; i < 5; i++) {
      const x0 = (nx[i] - cx) * s, x1 = (nx[i + 1] - cx) * s, y0 = (cy - F.H) * s, y1 = cy * s, u0 = xs[i] / F.W, u1 = xs[i + 1] / F.W, n = i * 4;
      pos.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0); uv.push(u0, 0, u1, 0, u1, 1, u0, 1); idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    return { g, below: (F.H - cy) * s, s };
  },
  dress(m) {
    const B = m.mbar; if (!B || B.frame || !this.on) return; this.shade();
    const big = m.boss || m.unique || m.champ || m.wb, k = big ? 'skull' : 'gold', F = this.F[k];
    // the fill sits in the hole; a slightly taller hole than the old bar keeps it readable on a phone
    const w = B.w, h = m.boss ? 0.3 : big ? 0.23 : 0.19, G2 = this.geo(F, w, h);
    const fr = new THREE.Mesh(G2.g, this.mat(k)); fr.renderOrder = 999; fr.position.z = 0.003; B.g.add(fr); B.frame = fr;
    const pad = 3 * G2.s;   // the fill runs a hair under the iron so no gap shows at the edges
    B.fg.scale.y = B.lag.scale.y = h + pad; B.bg.scale.set(w + pad * 2, h + pad * 2, 1);
    B.g.position.y += G2.below * 0.55 / (m.mesh.scale.y || 1);
  },
};
MBAR.make = wrap(MBAR.make, function (orig, m) {
  const r = orig.call(this, m);
  try { const B = m.mbar; if (B && !B.bg) B.bg = B.g.children[0]; HPF.dress(m); } catch (e) { console.warn('hpframes', e); }
  return r;
});
window.__HPF = HPF;
